/**
 * The nine services shown on the home page ("Training & wellness").
 * Copy supplied by the client. The physiotherapy line is generated from branch data,
 * because a physiotherapist is available at every open branch, not only Madhavaram.
 */
import type { IconName } from "@/components/Icon.astro";
import { isOpen, type Branch } from "./branches";

export interface Service {
  title: string;
  description: string;
  icon: IconName;
}

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function getServices(branches: Branch[]): Service[] {
  const physioAt = branches.filter((b) => isOpen(b) && b.data.physiotherapy).map((b) => b.data.name);
  return [
    { icon: "svc-strength", title: "Strength Training", description: "Progressive overload programming to build raw, usable strength." },
    { icon: "svc-fat-loss", title: "Fat Loss Programs", description: "Metabolic conditioning and structured nutrition to support sustainable fat loss." },
    { icon: "svc-muscle", title: "Muscle Building", description: "Hypertrophy-focused training for lean muscle and physique development." },
    { icon: "svc-personal", title: "Personal Training", description: "One-on-one coaching with a plan tailored to your body and schedule." },
    { icon: "svc-functional", title: "Functional Training", description: "Mobility, balance and athletic capacity for better movement in real life." },
    { icon: "svc-sports", title: "Sports Conditioning", description: "Speed, power and endurance training for competitive athletes." },
    { icon: "svc-rehab", title: "Injury Rehabilitation", description: "Structured recovery and return-to-training support under appropriate supervision." },
    {
      icon: "svc-physio",
      title: "Physiotherapy Support",
      description: physioAt.length
        ? `Professional assessment and physiotherapy support at ${list(physioAt)}.`
        : "Professional assessment and physiotherapy support.",
    },
    { icon: "svc-nutrition", title: "Nutrition Guidance", description: "Practical meal guidance designed around goals, preferences and lifestyle." },
  ];
}
