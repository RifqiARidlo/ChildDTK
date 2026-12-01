import { describe, expect, it } from "vitest";
import { classify, indicatorLabel, indicatorLongLabel } from "@/lib/domain/classify";
import { evaluateEws, type EwsVisit } from "@/lib/domain/ews";
import { evaluateFeeding, type FeedingAnswers } from "@/lib/domain/feeding-rules";
import { formatNumber, formatWeight, formatZ, parseDecimal } from "@/lib/domain/format";
import { computeMdd, mddApplies, type FoodGroupId } from "@/lib/domain/mdd";
import { evaluatePrenatal, type PrenatalInput } from "@/lib/domain/prenatal";

describe("classify: batas kategori", () => {
  it.each([
    ["lhfa", -3.01, "sangat_pendek"], ["lhfa", -3, "pendek"], ["lhfa", -2.01, "pendek"],
    ["lhfa", -2, "normal"], ["lhfa", 1, "normal"], ["lhfa", 2, "normal"],
    ["lhfa", 3, "normal"], ["lhfa", 3.01, "tinggi"],
    ["wfa", -3.01, "bb_sangat_kurang"], ["wfa", -3, "bb_kurang"], ["wfa", -2, "bb_normal"],
    ["wfa", 1, "bb_normal"], ["wfa", 1.01, "risiko_bb_lebih"],
    ["wflh", -3.01, "gizi_buruk"], ["wflh", -3, "gizi_kurang"], ["wflh", -2, "gizi_baik"],
    ["wflh", 1, "gizi_baik"], ["wflh", 1.01, "berisiko_gizi_lebih"], ["wflh", 2, "berisiko_gizi_lebih"],
    ["wflh", 2.01, "gizi_lebih"], ["wflh", 3, "gizi_lebih"], ["wflh", 3.01, "obesitas"],
  ] as const)("%s %d → %s", (indicator, z, code) => expect(classify(indicator, z).code).toBe(code));

  it("menolak NaN", () => expect(() => classify("lhfa", NaN)).toThrow(RangeError));
  it("label mengikuti panjang atau tinggi", () => {
    expect(indicatorLabel("lhfa", false)).toBe("PB/U");
    expect(indicatorLabel("wflh", true)).toBe("BB/TB");
    expect(indicatorLongLabel("lhfa", true)).toBe("tinggi badan menurut umur");
  });
});

describe("MDD: 10 kasus", () => {
  it.each<[FoodGroupId[], number, boolean]>([
    [[], 0, false],
    [[1], 1, false],
    [[1, 1, 1], 1, false],
    [[1, 2, 5, 7], 4, false],
    [[1, 2, 5, 6, 7], 5, true],
    [[2, 3, 5, 6, 8], 5, true],
    [[1, 2, 3, 4, 5, 6], 6, true],
    [[2, 3, 4, 5, 6, 7, 8], 7, true],
    [[1, 2, 3, 4, 5, 6, 7, 8], 8, true],
    [[2, 2, 5, 5, 7, 8], 4, false],
  ])("%j → %i", (groups, score, achieved) => {
    const r = computeMdd(groups.map((group) => ({ group, animalSource: group === 5 })));
    expect(r.score).toBe(score);
    expect(r.achieved).toBe(achieved);
    expect(r.presentGroups.length + r.emptyGroups.length).toBe(8);
    expect(r.remaining).toBe(Math.max(0, 5 - score));
    expect(r.hasAnimalSource).toBe(groups.includes(5));
  });
  it("berlaku 6–23 bulan", () => expect([5, 6, 23, 24].map(mddApplies)).toEqual([false, true, true, false]));
});

const visit = (lhfa: number | null, wflh: number | null = 0, weightKg: number | null = null): EwsVisit => ({
  weightKg,
  z: { lhfa, wfa: null, wflh },
});
const codes = (visits: EwsVisit[]) => evaluateEws(visits, false).map((a) => a.ruleCode);

describe("early warning", () => {
  it("kosong tanpa kunjungan atau tanpa z", () => {
    expect(codes([])).toEqual([]);
    expect(codes([visit(null, null)])).toEqual([]);
  });
  it("CLS_BAHAYA", () => {
    expect(codes([visit(-3.01)])).toEqual(["CLS_BAHAYA"]);
    expect(codes([visit(0, -3.01)])).toEqual(["CLS_BAHAYA"]);
    expect(codes([visit(-3)])).toEqual(["CLS_RISIKO"]);
  });
  it("CLS_RISIKO", () => {
    expect(codes([visit(-2.01)])).toEqual(["CLS_RISIKO"]);
    expect(codes([visit(-2)])).toEqual(["Z_NEAR_MINUS2"]);
  });
  it("Z_NEAR_MINUS2", () => {
    expect(codes([visit(-1.51)])).toEqual(["Z_NEAR_MINUS2"]);
    expect(codes([visit(-1.5)])).toEqual([]);
  });
  it("Z_DROP tepat di ambang terpicu", () => {
    expect(codes([visit(-0.9), visit(-1.4)])).toEqual(["Z_DROP"]);
    expect(codes([visit(-0.9), visit(-1.39)])).toEqual([]);
    expect(codes([visit(null), visit(-1.4)])).toEqual([]);
  });
  it("Z_DROP berisi angka nyata", () => {
    const [alert] = evaluateEws([visit(-0.9), visit(-1.5)], false);
    expect(alert?.reason).toContain("−0,90 SD ke −1,50 SD");
    expect(alert?.provisional).toBe(true);
  });
  it("WT_NOT_GAIN_2X", () => {
    const w = (...kg: (number | null)[]) => codes(kg.map((k) => visit(0, 0, k)));
    expect(w(9, 9, 9)).toEqual(["WT_NOT_GAIN_2X"]);
    expect(w(9, 8.9, 8.8)).toEqual(["WT_NOT_GAIN_2X"]);
    expect(w(8.8, 9, 9)).toEqual([]);
    expect(w(9, 9, 9.1)).toEqual([]);
    expect(w(9, 9)).toEqual([]);
    expect(w(9, null, 9)).toEqual([]);
    expect(w(8, 9, 9, 9)).toEqual(["WT_NOT_GAIN_2X"]);
  });
  it("alasan BB menampilkan deret angka", () => {
    const alerts = evaluateEws([9, 9, 9].map((k) => visit(0, 0, k)), false);
    expect(alerts[0]?.reason).toContain("BB 9,0 → 9,0 → 9,0 kg");
  });
  it("urut bahaya, risiko, waspada", () => {
    const alerts = evaluateEws([visit(-1, 0, 9), visit(-1.2, 0, 9), visit(-2.4, -3.2, 9)], true);
    expect(alerts.map((a) => a.level)).toEqual(["bahaya", "risiko", "waspada", "waspada", "waspada"]);
  });
});

const healthy: PrenatalInput = { muacCm: 25, hbGdl: 12, heightCm: 155, ageYears: 25, gravida: 2, intervalMonths: 30 };
const factors = (patch: Partial<PrenatalInput>) => evaluatePrenatal({ ...healthy, ...patch }).triggered.map((f) => f.code);

describe("skor prenatal", () => {
  it("tanpa faktor", () => expect(factors({})).toEqual([]));
  it.each<[Partial<PrenatalInput>, string[]]>([
    [{ muacCm: 23.4 }, ["MUAC"]], [{ muacCm: 23.5 }, []],
    [{ hbGdl: 10.9 }, ["HB"]], [{ hbGdl: 11 }, []],
    [{ heightCm: 149.9 }, ["HEIGHT"]], [{ heightCm: 150 }, []],
    [{ ageYears: 19 }, ["AGE"]], [{ ageYears: 20 }, []], [{ ageYears: 35 }, []], [{ ageYears: 36 }, ["AGE"]],
    [{ intervalMonths: 23 }, ["INTERVAL"]], [{ intervalMonths: 24 }, []],
  ])("%j → %j", (patch, expected) => expect(factors(patch)).toEqual(expected));
  it("data kosong dilaporkan, bukan dianggap aman", () => {
    const r = evaluatePrenatal({ muacCm: null, hbGdl: null, heightCm: null, ageYears: null, gravida: null, intervalMonths: null });
    expect(r.triggered).toEqual([]);
    expect(r.missing).toHaveLength(r.totalFactors);
  });
  it("kehamilan pertama: jarak tidak berlaku", () => {
    const r = evaluatePrenatal({ ...healthy, gravida: 1, intervalMonths: null });
    expect(r.missing).toEqual([]);
    expect(r.notApplicable).toHaveLength(1);
  });
  it("setiap faktor punya sumber dan ambang", () => {
    const r = evaluatePrenatal({ muacCm: 20, hbGdl: 9, heightCm: 140.5, ageYears: 40, gravida: 3, intervalMonths: 6 });
    expect(r.triggered).toHaveLength(5);
    expect(r.triggered.every((f) => f.source && f.threshold && f.label)).toBe(true);
  });
});

const fed: FeedingAnswers = { groups: [1, 2, 5, 6, 7], mealsYesterday: 4, foodInsecure: false, recentIllness: false };
const feeding = (patch: Partial<FeedingAnswers>, months = 10) =>
  evaluateFeeding({ ...fed, ...patch }, months).map((r) => r.ruleCode);

describe("rekomendasi praktik makan", () => {
  it("tidak ada aturan terpicu", () => expect(feeding({})).toEqual([]));
  it("keragaman rendah hanya 6–23 bulan", () => {
    expect(feeding({ groups: [1, 2, 5] })).toEqual(["MDD_LOW"]);
    expect(feeding({ groups: [2, 5] }, 30)).toEqual([]);
  });
  it("tanpa pangan hewani sejak 6 bulan", () => {
    expect(feeding({ groups: [1, 2, 3, 7, 8] })).toEqual(["NO_ANIMAL"]);
    expect(feeding({ groups: [1] }, 4)).toEqual([]);
  });
  it("frekuensi makan per usia", () => {
    expect(feeding({ mealsYesterday: 1 }, 7)).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ mealsYesterday: 2 }, 7)).toEqual([]);
    expect(feeding({ mealsYesterday: 2 }, 9)).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ mealsYesterday: null })).toEqual([]);
  });
  it("ketahanan pangan dan sakit", () =>
    expect(feeding({ foodInsecure: true, recentIllness: true })).toEqual(["FOOD_INSECURE", "RECENT_ILLNESS"]));
});

describe("format", () => {
  it("angka Indonesia", () => {
    expect(formatNumber(-2.4)).toBe("−2,4");
    expect(formatNumber(-0.001, 2)).toBe("0,00");
    expect(formatZ(0.4)).toBe("+0,40 SD");
    expect(formatZ(-2.416)).toBe("−2,42 SD");
    expect(formatZ(0.001)).toBe("0,00 SD");
    expect(formatWeight(9)).toBe("9,0");
    expect(formatWeight(8.35)).toBe("8,35");
  });
  it("parseDecimal", () => {
    expect(parseDecimal(" 9,05 ")).toBe(9.05);
    expect(parseDecimal("9.1")).toBe(9.1);
    for (const bad of ["", "abc", "-1", "1,2,3", "1e3"]) expect(parseDecimal(bad)).toBeNull();
  });
});
