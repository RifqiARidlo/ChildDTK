import { getFood, getLesson } from "@/lib/content";
import type { FoodGroupId } from "@/lib/domain/mdd";
import {
  PLATE_AGES,
  PLATE_PARTS,
  type PlateAgeKey,
  type PlateExamples,
  type PlateLinks,
} from "@/lib/isi-piringku-parts";
import { filterRecipes } from "@/lib/recommend";

/** Resep MP-ASI untuk rentang usia `ageRange` yang memuat kelompok pangan tiap bagian. Tanpa resep untuk jalur hamil. */
export function plateLinks({
  withRecipes,
  ageRange = [12, 23],
}: {
  withRecipes: boolean;
  ageRange?: readonly [number, number];
}): PlateLinks {
  const pool = withRecipes ? filterRecipes({ ageRange: [ageRange[0], ageRange[1]], foods: [], search: "" }) : [];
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

/** Tautan materi + resep untuk setiap pilihan usia di Isi Piringku. */
export function plateLinksByAge(): Record<PlateAgeKey, PlateLinks> {
  return Object.fromEntries(
    PLATE_AGES.map((a) => [a.key, plateLinks({ withRecipes: true, ageRange: a.recipeRange })]),
  ) as Record<PlateAgeKey, PlateLinks>;
}

/** Kartu "Untuk si kecil" dari Materi 2 (dipakai bila ibu memilih usia di bawah 2 tahun). */
export function plateChildNote(): { body: string; source: string } | undefined {
  const card = getLesson("isi-piringku")?.cards.find((c) => c.title === "Untuk si kecil");
  return card ? { body: card.body, source: card.source } : undefined;
}
