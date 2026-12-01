import { describe, expect, it } from "vitest";
import { foodItems } from "@/lib/content";
import { computeMdd } from "@/lib/domain/mdd";
import { filterRecipes, nextLesson, suggestFood } from "@/lib/recommend";

const slugs = (patch: Partial<Parameters<typeof filterRecipes>[0]>) =>
  filterRecipes({ ageRange: null, foods: [], search: "", ...patch }).map((r) => r.slug);

describe("filter resep", () => {
  it("pangan hewani tampil lebih dulu", () =>
    expect(slugs({})).toEqual(["bubur-tim-telur-bayam", "bubur-kacang-hijau-tempe"]));
  it("usia", () => {
    expect(slugs({ ageRange: [9, 11] })).toHaveLength(2);
    expect(slugs({ ageRange: [12, 23] })).toEqual([]);
  });
  it("bahan dan pencarian digabung", () => {
    expect(slugs({ foods: ["tempe"] })).toEqual(["bubur-kacang-hijau-tempe"]);
    expect(slugs({ search: "TELUR" })).toEqual(["bubur-tim-telur-bayam"]);
    expect(slugs({ foods: ["tempe"], search: "telur" })).toEqual([]);
  });
});

describe("saran", () => {
  const pick = (keys: string[]) =>
    suggestFood(computeMdd(foodItems().filter((f) => keys.includes(f.key))), foodItems())?.food.key;
  it("contoh Figma I-05 menyarankan telur", () =>
    expect(pick(["asi", "nasi", "ikan-kembung", "wortel"])).toBe("telur-ayam"));
  it("tidak menyarankan kelompok yang sudah ada", () => {
    expect(pick(["telur-ayam"])).not.toBe("telur-ayam");
    expect(pick(foodItems().map((f) => f.key))).toBeUndefined();
  });
  it("materi berikutnya sesuai jalur", () => {
    const hamil = { track: "hamil", months: null, trimester: 2 } as const;
    expect(nextLesson(hamil, new Set())?.track).toBe("hamil");
    expect(nextLesson({ track: "balita", months: 9, trimester: null }, new Set())?.slug).toBe("mpasi-per-usia");
    expect(nextLesson(hamil, new Set(["anemia-ttd"]))?.slug).toBe("anemia-ttd");
  });
});
