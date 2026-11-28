import { getCollection, type CollectionEntry } from "astro:content";
import { BRAND } from "./brand";

export type Branch = CollectionEntry<"branches">;

/** Published branches in display order. */
export async function getBranches(): Promise<Branch[]> {
  const all = await getCollection("branches", (b) => b.data.published);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const branchUrl = (b: Branch) => `/branches/${b.id}/`;
export const isOpen = (b: Branch) => b.data.status === "open";
export const isPreBooking = (b: Branch) => b.data.status === "pre-booking" && Boolean(b.data.contact);
export const indexLabel = (b: Branch) => String(b.data.order).padStart(2, "0");

/** "Est. 2020" / "Pre-booking open" / "Coming soon". */
export function statusLabel(b: Branch): string {
  if (b.data.status === "pre-booking") return "Pre-booking open";
  if (b.data.status === "coming-soon") return "Coming soon";
  return b.data.established ? `Est. ${b.data.established}` : "Open";
}

export function formatStat(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

/** Pre-filled WhatsApp enquiry link for a branch (the current site's behaviour, kept). */
export function whatsappUrl(b: Branch, message?: string): string | null {
  if (!b.data.contact) return null;
  const text = message ?? `Hi V4 Fitness ${b.data.name}, I'd like to know more about membership.`;
  return `https://wa.me/${b.data.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp link with a pre-booking message (pre-booking branches). */
export function preBookUrl(b: Branch): string | null {
  return whatsappUrl(b, `Hi V4 Fitness ${b.data.name}, I would like to pre-book a membership.`);
}

/** Published coaches / verified + consented transformations only (see content.config.ts). */
export async function getPublishedCoaches(branchId?: string) {
  const all = (await getCollection("coaches", (c) => c.data.published)).sort((a, b) => a.data.order - b.data.order);
  return branchId ? all.filter((c) => c.data.branch?.id === branchId) : all;
}

export async function getVerifiedTransformations(branchId?: string) {
  const all = (await getCollection("transformations", (t) => t.data.published && t.data.verified && t.data.consent))
    .sort((a, b) => a.data.order - b.data.order);
  return branchId ? all.filter((t) => t.data.branch?.id === branchId) : all;
}

/* ---------- Structured data ---------------------------------------------- */

export function organizationJsonLd(site: URL, branches: Branch[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": new URL("/#organization", site).href,
    name: BRAND.name,
    url: site.href,
    logo: new URL("/favicon.png", site).href,
    sameAs: BRAND.instagram.map((i) => i.url),
    subOrganization: branches.map((b) => ({ "@id": new URL(`${branchUrl(b)}#gym`, site).href })),
  };
}

/**
 * HealthClub (a LocalBusiness subtype) per branch. Only verified fields are emitted;
 * address, geo and hours appear automatically once they are added to branches.json.
 */
export function branchJsonLd(site: URL, b: Branch) {
  const d = b.data;
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HealthClub",
    "@id": new URL(`${branchUrl(b)}#gym`, site).href,
    name: `${BRAND.name} ${d.name}`,
    url: new URL(branchUrl(b), site).href,
    description: d.seo.description,
    parentOrganization: { "@id": new URL("/#organization", site).href },
    areaServed: `${d.name}, ${BRAND.city}`,
  };
  if (d.established) ld.foundingDate = String(d.established);
  if (d.contact) {
    ld.telephone = d.contact.tel;
    ld.sameAs = [d.contact.instagram, d.contact.mapUrl].filter(Boolean);
  }
  if (d.address) {
    ld.address = {
      "@type": "PostalAddress",
      streetAddress: d.address.street,
      addressLocality: d.address.locality,
      addressRegion: d.address.region,
      postalCode: d.address.postalCode,
      addressCountry: "IN",
    };
  }
  if (d.geo) ld.geo = { "@type": "GeoCoordinates", latitude: d.geo.lat, longitude: d.geo.lng };
  if (d.hours) {
    ld.openingHoursSpecification = d.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    }));
  }
  return ld;
}

export function breadcrumbJsonLd(site: URL, items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: new URL(it.href, site).href,
    })),
  };
}
