import { describe, expect, it } from "vitest";
import { getFood, getRecipe } from "@/lib/content";
import { plateLinks } from "@/lib/isi-piringku";
import { PLATE_PARTS } from "@/lib/isi-piringku-parts";

describe("Isi Piringku interaktif", () => {
  it("proporsi berjumlah satu piring", () => {
    expect(PLATE_PARTS.reduce((sum, p) => sum + p.share, 0)).toBeCloseTo(1, 10);
  });

  it("setiap bagian punya materi dan 2 resep 12–24 bln dengan kelompok pangan yang cocok", () => {
    const links = plateLinks({ withRecipes: true });
    for (const part of PLATE_PARTS) {
      const { lesson, recipes } = links[part.key];
      expect(lesson?.href).toBe(`/ibu/belajar/${part.lesson}`);
      expect(recipes).toHaveLength(2);
      for (const r of recipes) {
        const recipe = getRecipe(r.href.replace("/ibu/resep/", ""));
        expect(recipe?.ageMonths).toEqual([12, 23]);
        const groups = recipe!.ingredients.map((i) => getFood(i.foodKey)?.group);
        expect(groups.some((g) => (part.groups as readonly number[]).includes(g ?? 0))).toBe(true);
      }
    }
  });

  it("jalur hamil tanpa resep MP-ASI", () => {
    const links = plateLinks({ withRecipes: false });
    expect(PLATE_PARTS.every((p) => links[p.key].recipes.length === 0)).toBe(true);
  });
});
