import { getFood, getLesson } from "@/lib/content";
import type { FoodGroupId } from "@/lib/domain/mdd";
import { PLATE_PARTS, type PlateExamples, type PlateLinks } from "@/lib/isi-piringku-parts";
import { filterRecipes } from "@/lib/recommend";

/** Resep MP-ASI paling tua (12–24 bln) yang memuat kelompok pangan bagian ini. Tanpa resep untuk jalur hamil. */
export function plateLinks({ withRecipes }: { withRecipes: boolean }): PlateLinks {
  const pool = withRecipes ? filterRecipes({ ageRange: [12, 23], foods: [], search: "" }) : [];
  const entries = PLATE_PARTS.map((part) => {
    const groups: readonly FoodGroupId[] = part.groups;
    const lesson = getLesson(part.lesson);
    const recipes = pool
      .filter((r) =>
        r.ingredients.some((i) => {
          const group = getFood(i.foodKey)?.group;
          return group !== undefined && groups.includes(group);
        }),
      )
      .slice(0, 2)
      .map((r) => ({ href: `/ibu/resep/${r.slug}`, title: r.title }));
    return [
      part.key,
      { lesson: lesson ? { href: `/ibu/belajar/${lesson.slug}`, title: lesson.title } : null, recipes },
    ] as const;
  });
  return Object.fromEntries(entries) as PlateLinks;
}

/** Nama bahan contoh per bagian piring (dari daftar bahan). */
export function plateExamples(): PlateExamples {
  return Object.fromEntries(
    PLATE_PARTS.map((part) => [part.key, part.examples.flatMap((key) => getFood(key)?.name ?? [])]),
  ) as PlateExamples;
}
