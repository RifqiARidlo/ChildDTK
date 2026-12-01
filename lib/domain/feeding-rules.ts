import { clinicalRules } from "@/config/clinical-rules";
import { computeMdd, groupLabel, mddApplies, type FoodGroupId } from "./mdd";

export type FeedingAnswers = {
  groups: FoodGroupId[];
  mealsYesterday: number | null;
  foodInsecure: boolean;
  recentIllness: boolean;
};

export type FeedingRuleCode = keyof typeof clinicalRules.feeding.actions;
export type FeedingRecommendation = {
  ruleCode: FeedingRuleCode;
  action: string;
  reason: string;
  provisional: boolean;
};

const ANIMAL_GROUPS: readonly FoodGroupId[] = [4, 5, 6];

export function evaluateFeeding(answers: FeedingAnswers, months: number): FeedingRecommendation[] {
  const { feeding, mdd } = clinicalRules;
  const out: FeedingRecommendation[] = [];
  const add = (ruleCode: FeedingRuleCode, reason: string) =>
    out.push({ ruleCode, action: feeding.actions[ruleCode], reason, provisional: feeding.provisional });
  const hasAnimal = answers.groups.some((g) => ANIMAL_GROUPS.includes(g));

  if (mddApplies(months)) {
    const result = computeMdd(answers.groups.map((group) => ({ group, animalSource: false })));
    if (!result.achieved) {
      const empty = result.emptyGroups.map(groupLabel).join(", ");
      add("MDD_LOW", `${result.score} dari 8 kelompok pangan, target minimal ${mdd.minGroups}. Belum ada: ${empty}.`);
    }
  }
  if (months >= mdd.ageMonths.min && !hasAnimal) {
    add("NO_ANIMAL", "Kemarin tidak ada susu, telur, daging, ikan, atau unggas.");
  }
  const minimum = feeding.minMeals.find((m) => months >= m.minMonths && months <= m.maxMonths);
  if (minimum && answers.mealsYesterday !== null && answers.mealsYesterday < minimum.meals) {
    const { minMealsSource } = feeding;
    add(
      "MEAL_FREQ_LOW",
      `Makan utama ${answers.mealsYesterday}×, minimal ${minimum.meals}× untuk usia ${months} bulan (${minMealsSource}).`,
    );
  }
  if (answers.foodInsecure) {
    add("FOOD_INSECURE", "Keluarga pernah kehabisan makanan atau uang untuk makan dalam sebulan terakhir.");
  }
  if (answers.recentIllness) add("RECENT_ILLNESS", "Anak sakit dalam 2 minggu terakhir.");
  return out;
}
