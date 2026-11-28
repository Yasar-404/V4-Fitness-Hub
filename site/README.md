# V4 Fitness website

Static website for V4 Fitness (Kodungaiyur, Madhavaram and Pattalam, North Chennai), built with [Astro](https://astro.build). It compiles to plain HTML, CSS and a few small scripts in `dist/`, so it can be hosted on any static host.

- Editing content (coaches, transformations, branches, galleries, reviews): see [`CONTENT-GUIDE.md`](CONTENT-GUIDE.md).

## Requirements

- Node.js 22.12 or newer (developed on Node 24)
- npm

## Commands

Run these from this `site/` folder.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Development server at http://localhost:4321 (hot reload) |
| `npm run check` | Type-check pages, components and content |
| `npm run build` | Type-check, then build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally to test the production build |

`npm run build` fails if any content file breaks its schema (for example a coach entry missing a name, or an image path that does not exist). Read the error, fix the entry, and build again.

## Deploying

The output in `dist/` is fully static.

1. `npm run build`
2. Upload the contents of `dist/` to the host (Netlify, Cloudflare Pages, Vercel, GitHub Pages, or any web server).

Host settings:

- URLs end in a slash (`/coaches/`). Serve `dist/<path>/index.html` for `/<path>/`.
- Serve `dist/404.html` for unknown URLs.
- Files in `dist/_astro/` have content hashes in their names. Cache them for a year (`Cache-Control: public, max-age=31536000, immutable`). Cache HTML for a short time or not at all.
- Enable gzip or Brotli compression (most hosts do this by default). The stylesheet is about 183 KB raw and 33 KB gzipped.
- The canonical domain is set in `astro.config.mjs` (`site`). Change it there if the domain changes. Canonical URLs, Open Graph URLs, the sitemap and structured data all use it.

## Why Astro 6 and the WASM overrides

`package.json` pins Astro 6 and overrides `esbuild` → `esbuild-wasm` and `rollup` → `@rollup/wasm-node`.

- The main development PC runs Windows Smart App Control, which blocks unsigned native binaries. Astro 7's bundler (rolldown) has no WebAssembly fallback there. Astro 6's toolchain does.
- Builds are a little slower. The output is the same.
- `npm audit` reports advisories against Astro ≤ 7.4.6 and sharp (see "Known issues"). To upgrade to Astro 7, build somewhere Smart App Control does not apply (CI, WSL or Linux hosting), remove the `overrides` block, and bump `astro`.

## Project structure

```
site/
├── CONTENT-GUIDE.md        How to edit coaches, transformations, branches, galleries and reviews
├── astro.config.mjs        Site URL, trailing slashes, sitemap
├── public/                 Copied as-is: favicon.png, apple-touch-icon.png, robots.txt
└── src/
    ├── content/            ← Website content (JSON). Edit these to change the site.
    │   ├── branches.json
    │   ├── coaches.json
    │   ├── transformations.json
    │   └── testimonials.json
    ├── content.config.ts   Schemas: which fields each content entry has and which are required
    ├── assets/             ← Images, processed and resized at build time
    │   ├── branches/       Branch hero and card photos
    │   ├── brand/          Logo
    │   ├── coaches/        One portrait per coach
    │   ├── features/       Facility photos (e.g. rehab room)
    │   ├── hero/           Home hero, services background, footer CTA background
    │   └── transformations/ <id>-before.webp / <id>-after.webp pairs
    ├── components/         Reusable UI (Nav, Footer, Button, Icon, CoachCard, BranchCard, Faq, Gallery, …)
    ├── layouts/
    │   └── BaseLayout.astro  <head>, SEO and social tags, analytics, nav and footer
    ├── lib/                Plain TypeScript helpers
    │   ├── brand.ts        Brand name, Instagram accounts, analytics ID, navigation links
    │   ├── branches.ts     Content queries (published branches/coaches/stories) and JSON-LD builders
    │   ├── calculators.ts  BMI/BMR/TDEE/body-fat formulas used on /tools/
    │   ├── faq.ts          FAQ questions, generated from branch data
    │   ├── services.ts     The nine services on the home page
    │   └── transformations.ts  Small helpers for transformation stories
    ├── pages/              One file per route
    │   ├── index.astro             /
    │   ├── branches/index.astro    /branches/
    │   ├── branches/[slug].astro   /branches/<id>/  (one template for every branch)
    │   ├── coaches.astro           /coaches/
    │   ├── transformations.astro   /transformations/
    │   ├── about.astro             /about/
    │   ├── tools.astro             /tools/
    │   ├── contact.astro           /contact/
    │   └── 404.astro
    ├── scripts/
    │   └── motion.ts       Scroll reveals, counters, nav state, dropdown, mobile menu, dialogs
    └── styles/
        ├── global.css      Entry point: fonts, then every stylesheet in cascade order
        ├── tokens.css      Design tokens: colours, type scale, spacing, motion
        ├── base.css        Reset, typography, layout primitives, reveal animations
        └── components/     One file per component or page area (see below)
```

### Styles

`src/styles/global.css` imports everything in a fixed order. The order matters: later files can refine earlier ones.

| File | Covers |
|---|---|
| `ui.css` | Icons, buttons, badges, section headings, media, gallery, forms, dialog, breadcrumb, layout helpers |
| `nav.css` | Header, branches dropdown, mobile menu, mobile action bar |
| `hero.css` | Page heroes (home and branch) |
| `branch-card.css` | Branch cards |
| `services.css` | Home services grid and rehab feature |
| `coach.css` | Coach cards, coaches page, "train with the team" panel |
| `transformation.css` | Transformation cards, featured story, filters |
| `testimonials.css` | Member reviews carousel |
| `faq.css` | FAQ accordion |
| `launch.css` | Coming-soon / pre-booking branch panel |
| `footer.css` | Footer |
| `about.css`, `contact.css`, `tools.css`, `branches.css` | Page-specific styles |

Colours, spacing and type sizes come from the variables in `tokens.css`. Change a token there rather than hard-coding a new value.

### Scripts

There is no client-side framework. Each interactive component carries its own small `<script>`: the FAQ accordion, reviews carousel, gallery lightbox, calculators, filters and enquiry form. Shared behaviour lives in `src/scripts/motion.ts`. Everything works without JavaScript, and animations switch off when the visitor prefers reduced motion.

### Images

- Put source images in `src/assets/…` and reference them from the content JSON with a path relative to that JSON file (`"../assets/coaches/name.webp"`).
- At build time Astro resizes each image into several widths, converts them to WebP and adds `srcset`, `sizes`, `width` and `height`. Do not pre-shrink photos. A 1200–2000 px wide source is ideal.
- Images that appear on first paint (page heroes, first coach cards on /coaches/) load eagerly. Everything below the fold loads lazily.
- `public/` is only for files that must keep a fixed URL (favicon, robots.txt).

### SEO

- Every page sets its title and description through `BaseLayout`. Branch pages take theirs from the `seo` block in `branches.json`.
- Canonical URLs, Open Graph and Twitter tags are generated in `BaseLayout.astro`. The share image defaults to the home hero, and each branch page uses its own hero, cropped to 1200 × 630.
- Structured data (JSON-LD): `Organization` on the home page, `HealthClub` on each branch page, `BreadcrumbList` on branch pages and `FAQPage` with the FAQ. Address, opening hours and map coordinates are added automatically once they are filled in for a branch.
- `@astrojs/sitemap` writes `sitemap-index.xml` on every build. `public/robots.txt` points to it.

## Removing unused images safely

1. Search for the file name in `src/` (content JSON, `.astro`, `.ts`, `.css`):
   `grep -rn "file-name" src`
2. If nothing references it, move it out of `src/assets/` (keep a copy outside the project rather than deleting it outright).
3. Run `npm run build`. A missing image that is still referenced fails the build with the file name, so a clean build confirms nothing depended on it.

Only images that are imported or referenced from content are included in the build, so an unused file in `src/assets/` does not slow the site down. It only clutters the project.

## Known issues

- `npm audit` lists advisories for `astro` ≤ 7.4.6 and `sharp`. The fix is Astro 7, which needs a build machine without Smart App Control (see above). The site is built statically from its own content, so the server-rendering and image-upload advisories do not apply to the deployed pages, but the upgrade should still be scheduled.
