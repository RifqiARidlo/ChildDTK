import { describe, expect, it } from "vitest";
import { foodItems, getFood, lessons, recipeHasAnimal, recipes, tips } from "@/lib/content";
import { lessonSchema, recipeSchema } from "@/lib/content-schema";

const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);

describe("content/", () => {
  it("semua file lolos skema dan punya sumber", () => {
    for (const lesson of lessons()) for (const card of lesson.cards) expect(card.source.trim()).not.toBe("");
    for (const recipe of recipes()) expect(recipe.source.trim()).not.toBe("");
    for (const tip of tips()) expect(tip.source.trim()).not.toBe("");
  });
  it("slug dan key unik", () => {
    unique(lessons().map((l) => l.slug));
    unique(recipes().map((r) => r.slug));
    unique(foodItems().map((f) => f.key));
  });
  it("setiap bahan resep ada di food-items.json", () => {
    for (const r of recipes()) for (const i of r.ingredients) expect(getFood(i.foodKey), i.foodKey).toBeDefined();
  });
  it("8 kelompok pangan terwakili", () => expect(new Set(foodItems().map((f) => f.group)).size).toBe(8));
  it("penanda pangan hewani resep", () => {
    const bySlug = Object.fromEntries(recipes().map((r) => [r.slug, recipeHasAnimal(r)]));
    expect(bySlug["bubur-tim-telur-bayam"]).toBe(true);
    expect(bySlug["bubur-kacang-hijau-tempe"]).toBe(false);
  });
});

describe("skema menolak konten cacat", () => {
  it("resep dan materi tanpa sumber", () => {
    expect(recipeSchema.safeParse({ ...recipes()[0], source: " " }).success).toBe(false);
    const lesson = structuredClone(lessons()[0]!);
    lesson.cards[0]!.source = "";
    expect(lessonSchema.safeParse(lesson).success).toBe(false);
  });
  it("jawaban kuis di luar pilihan dan sel tabel tidak lengkap", () => {
    const lesson = structuredClone(lessons().find((l) => l.cards.some((c) => c.table))!);
    lesson.quiz[0]!.answer = 9;
    expect(lessonSchema.safeParse(lesson).success).toBe(false);
    const broken = structuredClone(lessons().find((l) => l.cards.some((c) => c.table))!);
    broken.cards.find((c) => c.table)!.table!.rows[0]!.cells.pop();
    expect(lessonSchema.safeParse(broken).success).toBe(false);
  });
});
