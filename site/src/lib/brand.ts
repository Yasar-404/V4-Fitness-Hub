/** Brand-level constants. Branch facts live in src/content/branches.json. */
export const BRAND = {
  name: "V4 Fitness",
  promise: "One standard. Every branch.",
  region: "North Chennai",
  city: "Chennai",
  /** Home hero headline. */
  headline: ["Your strength.", "Your standard."],
  defaultDescription:
    "V4 Fitness: premium gyms across North Chennai in Kodungaiyur and Madhavaram, with Pattalam coming soon. Certified trainers and physiotherapy support.",
  instagram: [
    { handle: "@v4fitnesshub", url: "https://www.instagram.com/v4fitnesshub/" },
    { handle: "@v4fitness_rehab", url: "https://www.instagram.com/v4fitness_rehab/" },
    { handle: "@v4fitnessandrehab_elite", url: "https://www.instagram.com/v4fitnessandrehab_elite/" },
  ],
  analyticsId: "G-7NQJ9QN69P",
} as const;

export const NAV = [
  { label: "Coaches", href: "/coaches/" },
  { label: "Transformations", href: "/transformations/" },
  { label: "About", href: "/about/" },
] as const;

export const FOOTER_EXPLORE = [
  { label: "All branches", href: "/branches/" },
  { label: "Coaches", href: "/coaches/" },
  { label: "Transformations", href: "/transformations/" },
  { label: "About", href: "/about/" },
  { label: "Tools", href: "/tools/" },
  { label: "Contact", href: "/contact/" },
] as const;
