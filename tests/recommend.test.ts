import { describe, expect, it } from "vitest";
import { foodItems, recipeHasAnimal } from "@/lib/content";
import { computeMdd } from "@/lib/domain/mdd";
import { AGE_BANDS, ageBandLabel, filterRecipes, lessonsFor, nextLesson, suggestFood } from "@/lib/recommend";

const slugs = (patch: Partial<Parameters<typeof filterRecipes>[0]>) =>
  filterRecipes({ ageRange: null, foods: [], search: "", ...patch }).map((r) => r.slug);

describe("filter resep", () => {
  it("pangan hewani tampil lebih dulu", () => {
    const list = filterRecipes({ ageRange: null, foods: [], search: "" });
    const animal = list.map(recipeHasAnimal);
    expect(animal.indexOf(false) === -1 || animal.lastIndexOf(true) < animal.indexOf(false)).toBe(true);
  });
  it("usia", () => {
    expect(slugs({ ageRange: [6, 8] })).toHaveLength(11);
    expect(slugs({ ageRange: [9, 11] })).toHaveLength(11);
    expect(slugs({ ageRange: [12, 23] })).toHaveLength(8);
  });
  it("bahan dan pencarian digabung", () => {
    expect(slugs({ foods: ["tempe"] }).sort()).toEqual(
      [
        "bubur-ikan-jagung",
        "bubur-tepung-jagung-ikan-tempe",
        "nasi-ikan-kuah-kuning",
        "nasi-tim-kangkung-saus-pepaya",
        "nasi-tim-tempe",
        "nugget-tempe-ayam-sayuran",
      ].sort(),
    );
    expect(slugs({ search: "KANJU" })).toEqual(["bubur-kanju-rumbi-ayam-udang"]);
    expect(slugs({ foods: ["tempe"], search: "nugget" })).toEqual(["nugget-tempe-ayam-sayuran"]);
    expect(slugs({ foods: ["tempe"], search: "kanju" })).toEqual([]);
  });
});

describe("label usia resep (D-009)", () => {
  it("batas atas eksklusif seperti Permenkes", () => {
    expect(AGE_BANDS.map((b) => ageBandLabel(b.range))).toEqual(AGE_BANDS.map((b) => b.label));
    expect(ageBandLabel([9, 11])).toBe("9–12 bln");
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
});

describe("materi", () => {
  const balita = (months: number | null) => ({ track: "balita", months, trimester: null }) as const;
  const hamil = { track: "hamil", months: null, trimester: 2 } as const;
  const slugsFor = (context: Parameters<typeof lessonsFor>[0]) => lessonsFor(context).map((l) => l.slug);

  it("jalur balita memakai Materi 1–10, jalur hamil Materi 1, 2, 3, 4, 7, 8, 11 + anemia", () => {
    expect(lessonsFor(balita(null)).map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(lessonsFor(hamil).map((l) => l.order)).toEqual([1, 2, 3, 4, 7, 8, 11, 12]);
  });
  it("O-05: Isi Piringku tidak tampil untuk anak di bawah 24 bulan", () => {
    expect(slugsFor(balita(23))).not.toContain("isi-piringku");
    expect(slugsFor(balita(24))).toContain("isi-piringku");
    expect(slugsFor(hamil)).toContain("isi-piringku");
  });
  it("usia anak menyaring materi", () => {
    expect(slugsFor(balita(9))).not.toContain("sayur-buah");
    expect(slugsFor(balita(30))).not.toContain("mpasi-per-usia");
    expect(slugsFor(balita(3))).not.toContain("keragaman-pangan");
  });
  it("prioritas usia: 6–11 bulan Materi 6 lalu 4; ≥ 12 bulan Materi 2, 3, 9", () => {
    expect(slugsFor(balita(9)).slice(0, 2)).toEqual(["mpasi-per-usia", "pangan-hewani"]);
    expect(slugsFor(balita(14)).slice(0, 2)).toEqual(["sayur-buah", "makan-responsif"]);
    expect(slugsFor(balita(30)).slice(0, 3)).toEqual(["isi-piringku", "sayur-buah", "makan-responsif"]);
  });
  it("materi berikutnya = yang pertama belum selesai", () => {
    expect(nextLesson(balita(9), new Set())?.slug).toBe("mpasi-per-usia");
    expect(nextLesson(balita(9), new Set(["mpasi-per-usia"]))?.slug).toBe("pangan-hewani");
    expect(nextLesson(hamil, new Set(["gizi-seimbang"]))?.slug).toBe("isi-piringku");
    const all = new Set(lessonsFor(hamil).map((l) => l.slug));
    expect(nextLesson(hamil, all)).toBeNull();
  });
});
