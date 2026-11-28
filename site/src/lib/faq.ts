/**
 * FAQ answers are generated from branch data, so they stay correct as branches change.
 * Content rule: answers only state what branch data confirms (no unconfirmed claims
 * such as a "dedicated rehab facility" or a "free trial").
 * Each answer may carry a next-step link (shown under the answer, not in the JSON-LD).
 */
import { BRAND } from "./brand";
import { branchUrl, isOpen, preBookUrl, whatsappUrl, type Branch } from "./branches";

export interface FaqItem { q: string; a: string; link?: { href: string; label: string; external?: boolean } }

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function buildFaq(branches: Branch[]): FaqItem[] {
  const open = branches.filter(isOpen);
  const soon = branches.filter((b) => !isOpen(b));
  const physioBranches = open.filter((b) => b.data.physiotherapy);
  const physio = physioBranches.map((b) => b.data.name);
  const items: FaqItem[] = [
    {
      q: `Where are ${BRAND.name} branches?`,
      a: `${BRAND.name} has branches in ${list(open.map((b) => `${b.data.name}`))}, ${BRAND.city}${
        soon.length ? `, with ${list(soon.map((b) => b.data.name))} coming soon` : ""
      }.`,
      link: { href: "/branches/", label: "View all branches" },
    },
  ];
  if (physio.length) {
    const wa = physioBranches[0] ? whatsappUrl(physioBranches[0], `Hi V4 Fitness ${physioBranches[0].data.name}, I'd like to ask about physiotherapy support.`) : null;
    items.push({
      q: "Is physiotherapy available?",
      a: `Yes. A physiotherapist is available at ${list(physio)}. Ask the branch team about physiotherapy support when you enquire.`,
      link: wa ? { href: wa, label: "Ask about physiotherapy", external: true } : undefined,
    });
  }
  items.push({
    q: "Are the trainers certified?",
    a: `Yes. Every open ${BRAND.name} branch is staffed by certified trainers.`,
    link: { href: "/coaches/", label: "Meet the coaches" },
  });
  items.push({
    q: "How do I join?",
    a: "Send an enquiry from the website or message your nearest branch on WhatsApp. The branch team will reply with membership details.",
    link: { href: "/contact/", label: "Enquire now" },
  });
  for (const b of soon) {
    const pre = b.data.status === "pre-booking" && b.data.contact;
    const preUrl = pre ? preBookUrl(b) : null;
    items.push({
      q: `When does ${b.data.name} open?`,
      a: (b.data.openingDate
        ? `${BRAND.name} ${b.data.name} opens on ${new Date(b.data.openingDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.`
        : `The opening date for ${b.data.name} will be announced soon. Follow ${BRAND.instagram[0].handle} on Instagram to hear first.`)
        + (pre ? ` Pre-booking is open now: call or WhatsApp the ${b.data.name} team on ${b.data.contact!.phone}.` : ""),
      link: preUrl ? { href: preUrl, label: "Pre-book on WhatsApp", external: true } : { href: branchUrl(b), label: `Discover ${b.data.name}` },
    });
  }
  return items;
}
