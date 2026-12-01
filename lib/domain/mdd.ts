import { clinicalRules } from "@/config/clinical-rules";

export const FOOD_GROUPS = [
  { id: 1, label: "ASI", shortLabel: "ASI" },
  { id: 2, label: "Biji-bijian, akar & umbi", shortLabel: "Biji-bijian & umbi" },
  { id: 3, label: "Kacang-kacangan & biji", shortLabel: "Kacang-kacangan" },
  { id: 4, label: "Susu & olahannya", shortLabel: "Susu & olahan" },
  { id: 5, label: "Daging, ikan, unggas", shortLabel: "Daging & ikan" },
  { id: 6, label: "Telur", shortLabel: "Telur" },
  { id: 7, label: "Sayur & buah kaya vit. A", shortLabel: "Sayur & buah vit. A" },
  { id: 8, label: "Sayur & buah lain", shortLabel: "Sayur & buah lain" },
] as const;

export type FoodGroupId = (typeof FOOD_GROUPS)[number]["id"];
export type FoodRef = { group: FoodGroupId; animalSource: boolean };

export type MddResult = {
  score: number;
  achieved: boolean;
  remaining: number;
  presentGroups: FoodGroupId[];
  emptyGroups: FoodGroupId[];
  hasAnimalSource: boolean;
};

export function groupLabel(id: FoodGroupId): string {
  return FOOD_GROUPS[id - 1]?.shortLabel ?? "";
}

export function computeMdd(foods: readonly FoodRef[]): MddResult {
  const present = new Set(foods.map((f) => f.group));
  const ids = FOOD_GROUPS.map((g) => g.id);
  const presentGroups = ids.filter((id) => present.has(id));
  const score = presentGroups.length;
  const { minGroups } = clinicalRules.mdd;
  return {
    score,
    achieved: score >= minGroups,
    remaining: Math.max(0, minGroups - score),
    presentGroups,
    emptyGroups: ids.filter((id) => !present.has(id)),
    hasAnimalSource: foods.some((f) => f.animalSource),
  };
}

export function mddApplies(months: number): boolean {
  const { min, max } = clinicalRules.mdd.ageMonths;
  return months >= min && months <= max;
}
