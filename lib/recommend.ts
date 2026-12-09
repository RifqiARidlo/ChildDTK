import { getFood, lessons, recipeHasAnimal, recipes } from "@/lib/content";
import type { FoodItem, Lesson, Recipe, Stage, Track } from "@/lib/content-schema";
import type { MddResult } from "@/lib/domain/mdd";
import { pickSuggestion } from "@/lib/suggest";

export function suggestFood(result: MddResult, foods: readonly FoodItem[]) {
  return pickSuggestion(result, foods, new Set(recipes().flatMap((r) => r.ingredients.map((i) => i.foodKey))));
}

/** D-009: rentang Permenkes 41/2014 hlm. 60; batas atas eksklusif ("6–9 bln" = 6 sampai 8 bulan penuh). */
export const AGE_BANDS = [
  { key: "6-9", label: "6–9 bln", range: [6, 8] },
  { key: "9-12", label: "9–12 bln", range: [9, 11] },
  { key: "12-24", label: "12–24 bln", range: [12, 23] },
] as const;

export const ageBandLabel = ([min, max]: readonly [number, number]) => `${min}–${max + 1} bln`;

export type RecipeFilter = {
  ageRange: readonly [number, number] | null;
  foods: readonly string[];
  search: string;
  /** Bahan yang ditulis sendiri oleh ibu (tidak ada di daftar chip); dicocokkan ke judul dan nama bahan resep. */
  terms?: readonly string[];
};

function recipeTexts(r: Recipe): string[] {
  const names = r.ingredients.flatMap((i) => {
    const food = getFood(i.foodKey);
    return food ? [food.name, ...food.aliases] : [];
  });
  return [r.title, ...names].map((t) => t.toLowerCase());
}

/** Filter kombinasi; urut pangan hewani dulu, lalu jumlah bahan yang cocok. */
export function filterRecipes({ ageRange, foods, search, terms = [] }: RecipeFilter): Recipe[] {
  const needle = search.trim().toLowerCase();
  const wanted = terms.map((t) => t.toLowerCase());
  const matches = (r: Recipe) => {
    const texts = recipeTexts(r);
    const typed = wanted.filter((t) => texts.some((text) => text.includes(t))).length;
    return r.ingredients.filter((i) => foods.includes(i.foodKey)).length + typed;
  };
  return recipes()
    .filter((r) => !ageRange || (r.ageMonths[0] <= ageRange[1] && r.ageMonths[1] >= ageRange[0]))
    .filter((r) => (foods.length === 0 && wanted.length === 0) || matches(r) > 0)
    .filter((r) => !needle || recipeTexts(r).some((text) => text.includes(needle)))
    .sort(
      (a, b) =>
        Number(recipeHasAnimal(b)) - Number(recipeHasAnimal(a)) ||
        matches(b) - matches(a) ||
        a.title.localeCompare(b.title, "id"),
    );
}

export type LessonContext = { track: Track; months: number | null; trimester: number | null };

export const STAGES: readonly { id: Stage; label: string; hint: string }[] = [
  { id: "pahami", label: "Pahami", hint: "Dasar gizi seimbang" },
  { id: "praktikkan", label: "Praktikkan", hint: "Isi piring sehari-hari" },
  { id: "pantau", label: "Pantau & jaga", hint: "Sehat dan tumbuh baik" },
];

export function lessonFits(lesson: Lesson, { track, months, trimester }: LessonContext): boolean {
  if (!lesson.tracks.includes(track)) return false;
  // Usia anak hanya berlaku di jalur balita (materi sayur-buah juga untuk ibu hamil).
  if (track === "balita" && lesson.ageMonths && months !== null)
    return months >= lesson.ageMonths[0] && months <= lesson.ageMonths[1];
  if (track === "hamil" && lesson.trimesters && trimester !== null)
    return lesson.trimesters.some((t) => t === trimester);
  return true;
}

/**
 * Urutan disarankan dokumen Nayla: 6–11 bulan MP-ASI per usia, Isi Piringku sesuai usia, lalu pangan hewani;
 * ≥ 12 bulan Isi Piringku sesuai usia, sayur-buah, makan responsif. `lessonFits` menyaring yang tidak sesuai usia.
 */
function prioritySlugs({ track, months }: LessonContext): readonly string[] {
  if (track !== "balita" || months === null) return [];
  if (months >= 6 && months <= 11) return ["mpasi-per-usia", "isi-piringku-6-9", "isi-piringku-9-12", "pangan-hewani"];
  if (months >= 12) return ["isi-piringku-12-24", "isi-piringku", "sayur-buah", "makan-responsif"];
  return [];
}

/** Materi yang tampil untuk ibu ini: sesuai jalur dan usia anak, urut sesuai prioritas lalu nomor materi. */
export function lessonsFor(context: LessonContext): Lesson[] {
  const priority = prioritySlugs(context);
  const rank = (l: Lesson) => (priority.includes(l.slug) ? priority.indexOf(l.slug) : priority.length);
  return lessons()
    .filter((l) => lessonFits(l, context))
    .sort((a, b) => rank(a) - rank(b) || a.order - b.order);
}

/** Materi berikutnya yang belum selesai; null bila semua yang sesuai sudah selesai. */
export function nextLesson(context: LessonContext, completed: ReadonlySet<string>): Lesson | null {
  return lessonsFor(context).find((l) => !completed.has(l.slug)) ?? null;
}
