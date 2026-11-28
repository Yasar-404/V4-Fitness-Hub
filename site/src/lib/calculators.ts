/**
 * Calculator formulas, ported from the original js/calculators.js.
 * Pure functions with no DOM access, so they can be unit-tested.
 * Results are estimates for general guidance only (shown on the page).
 */
export type Sex = "male" | "female";

export interface Result {
  value: string;
  unit?: string;
  category?: string;
  note?: string;
  rows?: [string, string][];
}

const r1 = (n: number) => n.toFixed(1);
const kcal = (n: number) => `${Math.round(n).toLocaleString("en-IN")} kcal`;

export function bmi(heightCm: number, weightKg: number): Result | null {
  if (heightCm <= 0 || weightKg <= 0) return null;
  const m = heightCm / 100;
  const v = weightKg / (m * m);
  const [category, note] =
    v < 18.5 ? ["Underweight", "Consider a structured plan to gain healthy weight."]
    : v < 25 ? ["Healthy range", "Maintain it with regular strength training."]
    : v < 30 ? ["Overweight", "A coached fat-loss block can help."]
    : ["Obese", "Talk to a V4 coach about a safe, gradual plan."];
  return { value: r1(v), category, note };
}

/** Mifflin–St Jeor. */
export function bmrValue(sex: Sex, age: number, heightCm: number, weightKg: number): number | null {
  if (age <= 0 || heightCm <= 0 || weightKg <= 0) return null;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
}

export function bmr(sex: Sex, age: number, heightCm: number, weightKg: number): Result | null {
  const v = bmrValue(sex, age, heightCm, weightKg);
  if (v === null) return null;
  return {
    value: Math.round(v).toLocaleString("en-IN"),
    unit: "kcal/day",
    category: "Mifflin–St Jeor",
    note: "Energy your body uses at complete rest. Add activity to get your daily total (TDEE).",
  };
}

export const ACTIVITY = [
  { value: 1.2, label: "Sedentary (desk job)" },
  { value: 1.375, label: "Light (1–3 days/week)" },
  { value: 1.55, label: "Moderate (3–5 days/week)" },
  { value: 1.725, label: "Active (6–7 days/week)" },
  { value: 1.9, label: "Athlete (twice a day)" },
] as const;

export function tdee(sex: Sex, age: number, heightCm: number, weightKg: number, factor: number): Result | null {
  const b = bmrValue(sex, age, heightCm, weightKg);
  if (b === null || factor <= 0) return null;
  const v = b * factor;
  return {
    value: Math.round(v).toLocaleString("en-IN"),
    unit: "kcal/day",
    category: "Maintenance",
    rows: [["Fat loss", kcal(v - 500)], ["Maintain", kcal(v)], ["Muscle gain", kcal(v + 350)]],
  };
}

export const GOALS = [
  { value: -0.2, label: "Lose fat (−20%)" },
  { value: 0, label: "Maintain" },
  { value: 0.12, label: "Build muscle (+12%)" },
] as const;

export function calorieGoal(tdeeKcal: number, goal: number): Result | null {
  if (tdeeKcal <= 0) return null;
  const v = tdeeKcal * (1 + goal);
  return {
    value: Math.round(v).toLocaleString("en-IN"),
    unit: "kcal/day",
    category: "Daily target",
    rows: [
      ["Protein 30%", `${Math.round((v * 0.3) / 4)} g`],
      ["Carbs 40%", `${Math.round((v * 0.4) / 4)} g`],
      ["Fat 30%", `${Math.round((v * 0.3) / 9)} g`],
    ],
  };
}

/** U.S. Navy circumference method. */
export function bodyFat(sex: Sex, heightCm: number, neckCm: number, waistCm: number, hipCm: number): Result | null {
  if (heightCm <= 0 || neckCm <= 0 || waistCm <= 0) return null;
  const inner = sex === "male" ? waistCm - neckCm : waistCm + hipCm - neckCm;
  if (inner <= 0 || (sex === "female" && hipCm <= 0)) return null;
  const v = sex === "male"
    ? 495 / (1.0324 - 0.19077 * Math.log10(inner) + 0.15456 * Math.log10(heightCm)) - 450
    : 495 / (1.29579 - 0.35004 * Math.log10(inner) + 0.221 * Math.log10(heightCm)) - 450;
  if (!Number.isFinite(v) || v <= 0 || v > 70) return null;
  const bands = sex === "male" ? [6, 14, 18, 25] : [14, 21, 25, 32];
  const names = ["Essential", "Athletic", "Fit", "Average", "Above average"];
  const category = names[bands.findIndex((b) => v < b) === -1 ? 4 : bands.findIndex((b) => v < b)];
  return { value: r1(v), unit: "%", category, note: "An estimate from tape measurements. Ask your coach for a measured assessment." };
}

/** Informal self-check (the original site's scoring). Not a clinical or standardised test. */
export function readiness(pushups: number, plankSec: number, restingHr: number, workoutsPerWeek: number): Result | null {
  if (restingHr <= 0) return null;
  const s = Math.max(0, Math.min(100, Math.round(
    Math.min(30, pushups) + Math.min(30, plankSec / 4) + Math.max(0, 30 - (restingHr - 50) / 2) + Math.min(10, workoutsPerWeek * 2),
  )));
  const [category, note] =
    s < 40 ? ["Foundation", "Start with coached basics, three times a week."]
    : s < 65 ? ["Developing", "A solid base. Add structured progression."]
    : s < 85 ? ["Strong", "In good shape. Push towards performance goals."]
    : ["Advanced", "Fine-tune your training with a coach."];
  return { value: String(s), unit: "/100", category, note };
}

export const SPLITS: Record<string, string[]> = {
  "Fat loss": ["Full-body strength + 15 min intervals", "Upper body + steady cardio", "Lower body strength + core", "Conditioning circuit", "Full-body + intervals", "Active recovery / mobility"],
  "Muscle building": ["Push (chest, shoulders, triceps)", "Pull (back, biceps)", "Legs (quads, glutes)", "Upper hypertrophy", "Lower hypertrophy", "Arms + weak points"],
  Strength: ["Squat focus", "Bench focus", "Deadlift focus", "Overhead press + accessories", "Heavy singles + back-off sets", "Mobility / technique"],
  "General fitness": ["Full-body strength", "Cardio + core", "Functional circuit", "Full-body strength", "Mobility flow", "Outdoor / sport"],
};

export function workout(goal: string, days: number): Result | null {
  const list = SPLITS[goal] ?? SPLITS["General fitness"];
  if (days < 1) return null;
  return {
    value: String(days),
    unit: "days/week",
    category: goal,
    rows: Array.from({ length: days }, (_, i) => [`Day ${i + 1}`, list[i % list.length]] as [string, string]),
    note: "A V4 coach will set the load, reps and progression for you.",
  };
}
