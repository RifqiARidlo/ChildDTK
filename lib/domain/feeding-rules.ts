import { clinicalRules } from "@/config/clinical-rules";
import { computeMdd, groupLabel, mddApplies, type FoodGroupId } from "./mdd";

/** Kolom bertanda `?` ditambahkan 6 Des 2026; jawaban lama tidak memilikinya dan aturan terkait dilewati. */
export type FeedingAnswers = {
  groups: FoodGroupId[];
  /** Makan padat/lembik/lunak kemarin, termasuk selingan (IYCF MMF). */
  mealsYesterday: number | null;
  /** Minum susu selain ASI kemarin (MMF anak yang tidak menyusu); null = tidak tahu. */
  milkFeeds?: number | null;
  sweetDrink?: boolean;
  unhealthyFood?: boolean;
  foodInsecure: boolean;
  recentIllness: boolean;
};

export type FeedingRuleCode = keyof typeof clinicalRules.feeding.rules;
export type FeedingRecommendation = {
  ruleCode: FeedingRuleCode;
  action: string;
  reason: string;
  source?: string;
  provisional: boolean;
};

const BREAST_MILK: FoodGroupId = 1;
/** IYCF EFF: kelompok 5 (daging, ikan, unggas) dan 6 (telur); susu tidak dihitung. */
const EGG_FLESH: readonly FoodGroupId[] = [5, 6];
/** IYCF ZVF: kelompok 7 dan 8. */
const VEG_FRUIT: readonly FoodGroupId[] = [7, 8];

export function evaluateFeeding(answers: FeedingAnswers, months: number): FeedingRecommendation[] {
  const { feeding, mdd } = clinicalRules;
  const out: FeedingRecommendation[] = [];
  const add = (ruleCode: FeedingRuleCode, reason: string) => {
    const rule = feeding.rules[ruleCode];
    out.push({ ruleCode, action: rule.action, reason, source: rule.source, provisional: rule.provisional });
  };
  const has = (groups: readonly FoodGroupId[]) => answers.groups.some((g) => groups.includes(g));
  const iycf = months >= feeding.iycfAgeMonths.min && months <= feeding.iycfAgeMonths.max;

  if (mddApplies(months)) {
    const result = computeMdd(answers.groups.map((group) => ({ group, animalSource: false })));
    if (!result.achieved) {
      const empty = result.emptyGroups.map(groupLabel).join(", ");
      add("MDD_LOW", `${result.score} dari 8 kelompok pangan, target minimal ${mdd.minGroups}. Belum ada: ${empty}.`);
    }
  }
  if (months >= mdd.ageMonths.min && !has(EGG_FLESH)) {
    add("NO_ANIMAL", "Kemarin tidak makan telur, daging, ikan, atau unggas.");
  }

  const meals = answers.mealsYesterday;
  if (iycf && meals !== null) {
    if (has([BREAST_MILK])) {
      const minimum = feeding.minMeals.find((m) => months >= m.minMonths && months <= m.maxMonths);
      if (minimum && meals < minimum.meals) {
        add("MEAL_FREQ_LOW", `Masih menyusu; makan ${meals}×, minimal ${minimum.meals}× untuk usia ${months} bulan.`);
      }
    } else if (typeof answers.milkFeeds === "number") {
      const milk = answers.milkFeeds;
      const total = meals + milk;
      if (meals < 1 || total < feeding.nonBreastfedMinFeeds) {
        add(
          "MEAL_FREQ_LOW",
          `Tidak menyusu kemarin; makan ${meals}× + susu ${milk}× = ${total}×, minimal ${feeding.nonBreastfedMinFeeds}× (minimal 1× makan).`,
        );
      }
    }
  }

  if (iycf && !has(VEG_FRUIT)) add("ZERO_VEG_FRUIT", "Kemarin tidak makan sayur atau buah apa pun.");
  if (iycf && answers.sweetDrink) add("SWEET_DRINK", "Kemarin minum minuman manis.");
  if (iycf && answers.unhealthyFood) {
    add("UNHEALTHY_FOOD", "Kemarin makan permen, kue manis, keripik, gorengan, atau mi instan.");
  }
  if (answers.foodInsecure) {
    add("FOOD_INSECURE", "Keluarga pernah kehabisan makanan atau uang untuk makan dalam sebulan terakhir.");
  }
  if (answers.recentIllness) add("RECENT_ILLNESS", "Anak sakit dalam 2 minggu terakhir.");
  return out;
}
