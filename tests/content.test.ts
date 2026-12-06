import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { foodItems, getFood, lessons, recipeHasAnimal, recipes, sourceDocs, tips } from "@/lib/content";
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
    const recipe = recipes().find((r) => r.slug === "bubur-ikan-jagung")!;
    expect(recipeHasAnimal(recipe)).toBe(true);
    expect(recipeHasAnimal({ ...recipe, ingredients: recipe.ingredients.filter((i) => i.foodKey === "tempe") })).toBe(
      false,
    );
  });
  it("≥ 100 bahan dipetakan (I-05)", () => expect(foodItems().length).toBeGreaterThanOrEqual(100));
  it("kode TKPI bahan dan resep ada di data/tkpi/tkpi-2017.csv", () => {
    const codes = new Set(
      readFileSync(path.join(process.cwd(), "data/tkpi/tkpi-2017.csv"), "utf8")
        .split("\n")
        .slice(1)
        .map((line) => line.split(",")[0]),
    );
    for (const f of foodItems()) if (f.tkpiCode) expect(codes.has(f.tkpiCode), f.key).toBe(true);
    for (const r of recipes())
      for (const i of r.ingredients) if (i.tkpiCode) expect(codes.has(i.tkpiCode), `${r.slug}/${i.foodKey}`).toBe(true);
  });
  it("nilai gizi dari buku hanya untuk resep bersumber buku Kemenkes atau PGS", () => {
    for (const r of recipes())
      if (r.nutrition?.basis === "buku")
        expect(r.source, r.slug).toMatch(/^(Kemenkes RI \(20\d\d\), Buku Resep|Permenkes No\. 41\/2014)/);
  });
  it("≥ 30 resep (I-04)", () => expect(recipes().length).toBeGreaterThanOrEqual(30));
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

describe("sumber pedoman", () => {
  it("setiap dokumen valid dan judulnya unik", () => {
    const docs = sourceDocs();
    expect(docs.length).toBeGreaterThanOrEqual(10);
    expect(new Set(docs.map((d) => d.title)).size).toBe(docs.length);
  });
});
