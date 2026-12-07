import { describe, expect, it } from "vitest";
import { cleanFoodName, customFoodKey, parseCustomFood } from "@/lib/domain/custom-food";
import { computeMdd } from "@/lib/domain/mdd";

describe("makanan custom", () => {
  it("kunci dan parsing bolak-balik", () => {
    const key = customFoodKey(5, "  Ikan   tongkol ")!;
    expect(key).toBe("custom:5:Ikan tongkol");
    expect(parseCustomFood(key)).toEqual({ key, name: "Ikan tongkol", group: 5, animalSource: true, custom: true });
    expect(parseCustomFood(customFoodKey(8, "Buah naga")!)?.animalSource).toBe(false);
  });
  it("menolak nama atau kelompok tidak sah", () => {
    expect(customFoodKey(1, "ASI perah")).toBeNull();
    expect(customFoodKey(5, "a")).toBeNull();
    expect(customFoodKey(5, "x".repeat(41))).toBeNull();
    expect(cleanFoodName("=HYPERLINK(1)")).toBeNull();
    expect(cleanFoodName("<script>")).toBeNull();
    expect(parseCustomFood("custom:9:Apa")).toBeNull();
    expect(parseCustomFood("custom:5: Ikan")).toBeNull();
    expect(parseCustomFood("telur")).toBeNull();
  });
  it("ikut dihitung di skor keragaman", () => {
    const foods = ["custom:2:Nasi jagung", "custom:5:Ikan tongkol", "custom:7:Labu kuning"].map((k) => parseCustomFood(k)!);
    const mdd = computeMdd(foods);
    expect(mdd.score).toBe(3);
    expect(mdd.hasAnimalSource).toBe(true);
  });
});
