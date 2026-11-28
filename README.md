# V4 Fitness Hub & Rehab — website

Website for V4 Fitness, a group of premium gyms with physiotherapy support in North Chennai (Kodungaiyur, Madhavaram, and Pattalam opening soon).

## Repository layout

```text
V4-Fitness-Hub/
└── site/                  The website (Astro, static output). Start here.
    ├── README.md          Run, build, deploy, project structure
    └── CONTENT-GUIDE.md   How to add or edit coaches, transformations, branches, galleries and reviews
```

## Quick start

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # production build in site/dist/
```

To check the production build locally, run `npm run preview` in `site/` after building.

## Original photography

The unprocessed photos supplied for the site are kept outside the repository, in `C:\Projects\V4-Fitness-Hub-originals\` (`root-images\` holds the full original set). The site only uses the optimised copies in `site/src/assets/`.

## Updating content

Coaches, transformations, branches, galleries and reviews are plain JSON files in `site/src/content/`, with their photos in `site/src/assets/`. See [site/CONTENT-GUIDE.md](site/CONTENT-GUIDE.md).

## Author

**Yasar K** — UI/UX Designer & Front-End Developer

- Portfolio: https://yasardesigns.framer.website/
- Behance: https://www.behance.net/yasardesigns
