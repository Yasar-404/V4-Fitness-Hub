/**
 * Content model. Rule: anything the client has not verified is null (or verified: false),
 * and templates hide that module rather than showing placeholder copy.
 *
 * Adding a branch = one new entry in branches.json (plus photos). Routes, navigation,
 * footer, sitemap and JSON-LD all derive from it.
 */
import { defineCollection, reference } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

const branches = defineCollection({
  loader: file("src/content/branches.json"),
  schema: ({ image }) => z
    .object({
      order: z.number().int(),
      /** false hides the branch everywhere (page, menus, footer, sitemap) without deleting it. */
      published: z.boolean().default(true),
      /** Real branch photography only (path relative to branches.json). null renders a designed photo slot. */
      cover: image().nullable().default(null),
      /** Background for the branch page hero only (supplied by V4 Fitness). Falls back to `cover`. */
      hero: image().nullable().default(null),
      /**
       * Image for branch cards (home, /branches/, about). May be representative
       * (representative: true) until real branch photography exists. Never used as the
       * branch page hero or in JSON-LD; a real `cover` photo always takes priority.
       */
      card: z.object({ src: image(), representative: z.boolean().default(false) }).nullable().default(null),
      name: z.string(),
      /** "pre-booking": not open yet, but memberships can be pre-booked (needs contact). */
      status: z.enum(["open", "pre-booking", "coming-soon"]),
      /** Template variant: drives hero treatment and section order (see pages/branches/[slug].astro). */
      variant: z.enum(["established", "scale", "launch"]),
      established: z.number().int().nullable(),
      positioning: z.string(),
      summary: z.string(),
      stats: z
        .array(
          z.object({
            value: z.number().int().nonnegative(),
            suffix: z.string().default(""),
            label: z.string(),
          }),
        )
        .default([]),
      physiotherapy: z.boolean().nullable(),
      /** Support services confirmed by V4 Fitness for this branch (shown in the support section). */
      support: z.array(z.string()).default([]),
      /** Real photo of the branch support / physiotherapy space. */
      supportImage: image().nullable().default(null),
      contact: z
        .object({
          phone: z.string(),
          tel: z.string().regex(/^\+\d{10,13}$/),
          whatsapp: z.string().regex(/^\d{11,13}$/),
          instagram: z.url().nullable(),
          mapUrl: z.url().nullable(),
        })
        .nullable(),
      address: z
        .object({
          street: z.string(),
          locality: z.string(),
          city: z.string().default("Chennai"),
          region: z.string().default("Tamil Nadu"),
          postalCode: z.string(),
        })
        .nullable(),
      hours: z
        .array(z.object({ days: z.string(), opens: z.string(), closes: z.string() }))
        .nullable(),
      geo: z.object({ lat: z.number(), lng: z.number() }).nullable(),
      /** ISO date. Never set until the client confirms it. */
      openingDate: z.iso.date().nullable(),
      /** Real photography only. Each image needs alt text. */
      gallery: z
        .array(z.object({ src: image(), alt: z.string().min(3), caption: z.string().optional() }))
        .default([]),
      /** Confirmed facilities only. Nothing here is shown until the client lists it. */
      facilities: z
        .array(z.object({ name: z.string(), description: z.string().optional() }))
        .default([]),
      seo: z.object({
        title: z.string().max(70),
        description: z.string().max(170),
      }),
    })
    .refine((b) => b.status !== "open" || b.established !== null, {
      message: "Open branches need an established year",
    })
    .refine((b) => b.status !== "pre-booking" || b.contact !== null, {
      message: "Pre-booking branches need contact details",
    }),
});

const coaches = defineCollection({
  loader: file("src/content/coaches.json"),
  schema: ({ image }) =>
    z.object({
      /** Display order (lower first). */
      order: z.number().int().default(99),
      name: z.string(),
      /** Designation shown on the card, e.g. "Head Coach". */
      role: z.string(),
      branch: reference("branches").nullable(),
      /** e.g. "8 years". Hidden when null. */
      experience: z.string().nullable().default(null),
      /** Short focus areas, e.g. ["Strength", "Fat loss"]. Hidden when empty. */
      specializations: z.array(z.string()).default([]),
      /** Optional: without a photo the card shows a monogram until one is supplied. */
      image: image().optional(),
      /**
       * Per-photo framing so every portrait reads as one shoot: x = horizontal focus (%),
       * faceY = vertical position of the face in the source (%), zoom = scale that brings
       * the face to a common size. Use zoom >= 1: the tightest-framed photo is the reference.
       */
      portrait: z.object({ x: z.number(), faceY: z.number(), zoom: z.number().min(1) }).optional(),
      instagram: z.url().nullable(),
      certifications: z.array(z.string()).default([]),
      /** Certifications render only when this is true. */
      certificationsVerified: z.boolean().default(false),
      bio: z.string().max(180).nullable(),
      /**
       * Approved for publication (name, photo, role). The four current coaches are
       * published because the client already shows them on the live site.
       */
      published: z.boolean(),
    }),
});

const transformations = defineCollection({
  loader: file("src/content/transformations.json"),
  schema: ({ image }) =>
    z.object({
      order: z.number().int().default(99),
      /** false hides the story without deleting it. */
      published: z.boolean().default(true),
      /** One story is featured large on the home page. */
      featured: z.boolean().default(false),
      /** e.g. "Healthy weight loss" / "Healthy weight gain" (as supplied by V4 Fitness). */
      category: z.string(),
      startKg: z.number().positive().nullable(),
      endKg: z.number().positive().nullable(),
      /** Optional until supplied by the member / V4 Fitness. Hidden when null. */
      member: z.string().nullable(),
      branch: reference("branches").nullable(),
      duration: z.string().nullable(),
      before: image(),
      after: image(),
      quote: z.string().nullable(),
      /** Rendered only when both consent and verified are true. */
      consent: z.boolean(),
      verified: z.boolean(),
    }),
});

/**
 * Member testimonials. Only authentic reviews supplied by V4 Fitness belong here.
 * `placeholder: true` marks sample copy for layout preview: it is shown (and labelled)
 * in the dev server only and never reaches a production build.
 */
const testimonials = defineCollection({
  loader: file("src/content/testimonials.json"),
  schema: ({ image }) =>
    z.object({
      order: z.number().int().default(99),
      /** false hides the review without deleting it. */
      published: z.boolean().default(true),
      quote: z.string().min(10),
      name: z.string(),
      branch: reference("branches").nullable(),
      /** 1–5 in half steps, only as given by the member (e.g. from their Google review). Hidden when null. */
      rating: z.number().min(1).max(5).multipleOf(0.5).nullable(),
      photo: image().optional(),
      /** Show the "Verified member" label only when V4 Fitness has confirmed membership. */
      verified: z.boolean().default(false),
      placeholder: z.boolean().default(false),
    }),
});

export const collections = { branches, coaches, transformations, testimonials };
