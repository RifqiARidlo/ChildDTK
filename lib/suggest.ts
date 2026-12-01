import type { FoodGroupId, MddResult } from "@/lib/domain/mdd";

/** Urutan saran kelompok kosong: pangan hewani dulu; ASI tidak disarankan lewat resep. */
const SUGGEST_ORDER: readonly FoodGroupId[] = [6, 5, 7, 3, 8, 4, 2];

/** Bahan dari kelompok kosong; yang punya resep didahulukan. Aman dipakai di client. */
export function pickSuggestion<T extends { key: string; group: FoodGroupId }>(
  result: MddResult,
  foods: readonly T[],
  withRecipe: ReadonlySet<string>,
): { food: T; hasRecipe: boolean } | null {
  const candidates = SUGGEST_ORDER.filter((g) => result.emptyGroups.includes(g)).flatMap((g) =>
    foods.filter((f) => f.group === g).map((food) => ({ food, hasRecipe: withRecipe.has(food.key) })),
  );
  return candidates.find((c) => c.hasRecipe) ?? candidates[0] ?? null;
}
