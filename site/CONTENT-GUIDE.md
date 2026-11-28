# Content guide

How to update the V4 Fitness website's content. All content lives in four JSON files in `site/src/content/`, and all images live in `site/src/assets/`. You never need to edit a page or component to add, change or remove a coach, story, branch, photo or review.

After any change:

1. Run `npm run dev` in `site/` and check the page at http://localhost:4321.
2. Run `npm run build`. If an entry is missing a required field or points at an image that does not exist, the build stops and names the problem.

## Ground rules

- **Only publish what V4 Fitness has confirmed.** Unknown facts stay `null`, and the site hides that part of the page rather than showing placeholder text.
- **Image paths are relative to the JSON file**, so they always start with `../assets/`.
- **Every entry has an `id`.** Use lowercase letters, numbers and hyphens (`dinesh-kumar`). The id appears in URLs and links, so keep it stable once published.
- **`order`** controls display order (lower first).
- **`published: false`** hides an entry everywhere without deleting it.

---

## Coaches

File: `site/src/content/coaches.json` · Photos: `site/src/assets/coaches/`

```json
{
  "id": "dinesh-kumar",
  "order": 8,
  "name": "Dinesh Kumar",
  "role": "Coach",
  "branch": null,
  "experience": null,
  "specializations": [],
  "image": "../assets/coaches/dinesh-kumar.webp",
  "portrait": { "x": 50, "faceY": 36, "zoom": 1 },
  "instagram": "https://www.instagram.com/lifeofdinesh/",
  "certifications": [],
  "certificationsVerified": false,
  "bio": null,
  "published": true
}
```

| Field | Meaning |
|---|---|
| `name`, `role` | Shown on the card. `role` is the designation, e.g. "Head Coach", "Senior Physiotherapist". Roles containing "Head" appear under Leadership on /coaches/, roles containing "Physio" under Physiotherapy. |
| `branch` | A branch id (`"kodungaiyur"`) or `null` for coaches who work across branches. With a branch, the coach also appears on that branch's page and in the /coaches/ branch filter. |
| `experience` | Optional text, e.g. `"8 years"`. |
| `specializations` | Optional list, e.g. `["Strength", "Fat loss"]`. |
| `image` | Portrait photo. Leave it out to show the coach's initials until a photo arrives. |
| `portrait` | Framing so all portraits line up: `x` = horizontal focus (%), `faceY` = height of the face in the photo (%), `zoom` = scale (1 or more). Start with `{ "x": 50, "faceY": 36, "zoom": 1 }` and adjust if the face sits too high, low or small. |
| `certifications` | Shown only when `certificationsVerified` is `true`. |
| `bio` | Optional short description (180 characters max). |
| `published` | `false` hides the coach. |

**Add a coach**

1. Save a portrait as `site/src/assets/coaches/<id>.webp` (or `.jpg`). Use a vertical photo about 1100 × 1400 px with the face in the upper third. The four-up grid crops to the same frame for everyone.
2. Copy an existing entry in `coaches.json`, change `id`, `name`, `role`, `image` and `instagram`, and set `order`.

**Remove a coach:** set `"published": false` (reversible), or delete the entry and then the photo.

**Replace a coach's photo:** overwrite the image file with the new one, keeping the same file name. If the new photo is framed differently, adjust `portrait`.

---

## Transformations

File: `site/src/content/transformations.json` · Photos: `site/src/assets/transformations/`

```json
{
  "id": "t23",
  "order": 21,
  "featured": false,
  "category": "Healthy weight loss",
  "startKg": 88,
  "endKg": 76,
  "member": null,
  "branch": null,
  "duration": null,
  "before": "../assets/transformations/t23-before.webp",
  "after": "../assets/transformations/t23-after.webp",
  "quote": null,
  "consent": true,
  "verified": true
}
```

| Field | Meaning |
|---|---|
| `category` | Used for the filter chips on /transformations/. Reuse an existing category spelling ("Healthy weight loss", "Healthy weight gain", "Body transformation") so stories group together. |
| `startKg`, `endKg` | Shown on the photos and used for the change figure. `null` hides them. |
| `member` | The member's name, only with their permission. `null` shows "V4 Fitness member". |
| `branch`, `duration`, `quote` | Optional. Shown when filled in. |
| `featured` | One story should be `true`. It is shown large on the home page and at the top of /transformations/. |
| `consent`, `verified` | **Both must be `true`** for the story to appear: the member agreed to publication, and V4 Fitness confirmed the result. |
| `published` | Optional. `false` hides the story without deleting it. |

**Add a transformation**

1. Save the photos as `<id>-before.webp` and `<id>-after.webp` in `site/src/assets/transformations/`. Crop both to the same framing (portrait, roughly 4:5).
2. Copy an entry, update `id`, the two image paths, `category`, weights and `order`.

**Replace transformation photos:** overwrite `<id>-before.webp` / `<id>-after.webp` with the new files, keeping the names.

---

## Branches

File: `site/src/content/branches.json` · Photos: `site/src/assets/branches/`

Each branch entry automatically creates the page `/branches/<id>/` and adds the branch to the navigation menu, mobile menu, footer, branch cards, FAQ, sitemap and structured data. All branch pages share one template (`site/src/pages/branches/[slug].astro`).

| Field | Meaning |
|---|---|
| `name`, `order` | Display name and position. |
| `status` | `"open"`, `"pre-booking"` (not open yet, membership can be pre-booked; needs `contact`) or `"coming-soon"`. |
| `variant` | Page style: `"established"`, `"scale"` (gallery first) or `"launch"` (for branches not yet open). |
| `established` | Opening year. Required for open branches. |
| `positioning`, `summary` | Hero line and short description. |
| `stats` | This branch's own figures, e.g. `{ "value": 600, "suffix": "+", "label": "Clients" }`. Figures are never added across branches. Only use figures V4 Fitness has confirmed. |
| `physiotherapy`, `support`, `supportImage` | Whether a physiotherapist is available, which support services to list, and a photo of the space. |
| `contact` | `phone` (display), `tel` (`+91…`), `whatsapp` (digits only, with 91), `instagram`, `mapUrl` (Google Maps share link). |
| `address`, `hours`, `geo` | `null` until confirmed. Once filled in they appear on the page and in Google's structured data. `hours` example: `[{ "days": "Monday–Saturday", "opens": "05:00", "closes": "22:00" }]`. |
| `openingDate` | ISO date (`"2027-02-01"`). Only once confirmed. |
| `hero` | Background photo for the branch page hero. |
| `card` | Photo for branch cards. `"representative": true` marks a stand-in photo that is not of this branch. |
| `cover` | A real photo of the branch (takes priority over `card`). |
| `gallery` | Photos for the branch gallery (see below). |
| `facilities` | Confirmed facilities, e.g. `{ "name": "Cardio zone", "description": "…" }`. |
| `seo` | Page `title` (70 characters max) and `description` (170 max). |
| `published` | `false` hides the branch and its page. |

**Add a branch:** add photos to `site/src/assets/branches/` (e.g. `annanagar-hero.webp`), copy an existing entry, give it a new `id` (this becomes the URL), and fill in the fields. Nothing else needs to change.

**Edit branch details:** change the fields in place. Phone and WhatsApp numbers are used by every button, the footer and the enquiry form, so they only need changing here.

## Galleries

Branch galleries are the `gallery` list in `branches.json`. Each photo needs alt text describing it:

```json
"gallery": [
  { "src": "../assets/branches/madhavaram-cardio.webp", "alt": "Cardio area at V4 Fitness Madhavaram", "caption": "Cardio floor" },
  { "src": "../assets/branches/madhavaram-strength.webp", "alt": "Free weights and racks at V4 Fitness Madhavaram" }
]
```

The gallery section appears once the list has at least one photo. Photos open in a full-screen viewer (arrow keys and Esc work). Name files `<branch>-<area>.webp`.

## Testimonials (member reviews)

File: `site/src/content/testimonials.json`

```json
{ "id": "arun-kumar", "order": 1, "name": "Arun Kumar", "branch": "kodungaiyur", "rating": 5,
  "quote": "…", "verified": false, "placeholder": false }
```

- Only add **real reviews that the member agreed to share** (for example, copied from the branch's Google reviews with permission). Do not write or edit review text.
- `rating` is the member's own star rating (1–5, half stars allowed), or `null` to hide stars.
- `verified: true` adds a "Verified member" label. Set it only when V4 Fitness has confirmed the person is a member.
- `placeholder: true` marks sample text for layout testing: it is shown only on the development server, labelled "Sample", and never appears on the live site.
- `published: false` hides a review.
- The reviews section disappears automatically when there are no published reviews.

## Other content

| What | Where |
|---|---|
| Brand name, Instagram accounts, Google Analytics ID | `site/src/lib/brand.ts` |
| Header and footer links | `NAV` and `FOOTER_EXPLORE` in `site/src/lib/brand.ts` |
| The nine services on the home page | `site/src/lib/services.ts` |
| FAQ questions | `site/src/lib/faq.ts` (answers are generated from branch data) |
| Calculator formulas | `site/src/lib/calculators.ts` |
| Home page images | `site/src/assets/hero/` (replace a file with a new one of the same name) |
| Logo | `site/src/assets/brand/v4-logo.png`; favicon and app icon in `site/public/` |
