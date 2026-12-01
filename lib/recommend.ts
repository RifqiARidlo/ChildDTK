import { getFood, lessons, recipeHasAnimal, recipes } from "@/lib/content";
import type { FoodItem, Lesson, Recipe } from "@/lib/content-schema";
import type { MddResult } from "@/lib/domain/mdd";
import { pickSuggestion } from "@/lib/suggest";

export function suggestFood(result: MddResult, foods: readonly FoodItem[]) {
  return pickSuggestion(result, foods, new Set(recipes().flatMap((r) => r.ingredients.map((i) => i.foodKey))));
}

export type RecipeFilter = { ageRange: readonly [number, number] | null; foods: readonly string[]; search: string };

/** Filter kombinasi; urut pangan hewani dulu, lalu jumlah bahan yang cocok. */
export function filterRecipes({ ageRange, foods, search }: RecipeFilter): Recipe[] {
  const needle = search.trim().toLowerCase();
  const matches = (r: Recipe) => r.ingredients.filter((i) => foods.includes(i.foodKey)).length;
  return recipes()
    .filter((r) => !ageRange || (r.ageMonths[0] <= ageRange[1] && r.ageMonths[1] >= ageRange[0]))
    .filter((r) => foods.length === 0 || matches(r) > 0)
    .filter((r) => {
      if (!needle) return true;
      const names = r.ingredients.flatMap((i) => {
        const food = getFood(i.foodKey);
        return food ? [food.name, ...food.aliases] : [];
      });
      return [r.title, ...names].some((text) => text.toLowerCase().includes(needle));
    })
    .sort(
      (a, b) =>
        Number(recipeHasAnimal(b)) - Number(recipeHasAnimal(a)) ||
        matches(b) - matches(a) ||
        a.title.localeCompare(b.title, "id"),
    );
}

export type LessonContext = { track: Lesson["track"]; months: number | null; trimester: number | null };

export function lessonFits(lesson: Lesson, { months, trimester }: LessonContext): boolean {
  if (lesson.ageMonths && months !== null) return months >= lesson.ageMonths[0] && months <= lesson.ageMonths[1];
  if (lesson.trimesters && trimester !== null) return lesson.trimesters.some((t) => t === trimester);
  return true;
}

/** Materi berikutnya: belum selesai dan cocok, lalu belum selesai, lalu yang pertama. */
export function nextLesson(context: LessonContext, completed: ReadonlySet<string>): Lesson | null {
  const track = lessons().filter((l) => l.track === context.track);
  const open = track.filter((l) => !completed.has(l.slug));
  return open.find((l) => lessonFits(l, context)) ?? open[0] ?? track[0] ?? null;
}
