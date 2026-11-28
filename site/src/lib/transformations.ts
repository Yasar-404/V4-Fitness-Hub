import type { CollectionEntry } from "astro:content";

export type Story = CollectionEntry<"transformations">;

/** Signed change in kg, e.g. "−21" or "+12" (true minus sign). Null when weights are unknown. */
export function changeKg(s: Story): { sign: "−" | "+"; value: number } | null {
  const { startKg, endKg } = s.data;
  if (startKg == null || endKg == null) return null;
  const diff = endKg - startKg;
  return { sign: diff < 0 ? "−" : "+", value: Math.abs(diff) };
}

export const storyId = (s: Story) => `story-${s.id}`;
