import { describe, expect, it } from "vitest";
import { clinicalRules } from "@/config/clinical-rules";
import { classify, indicatorLabel, indicatorLongLabel } from "@/lib/domain/classify";
import { alertDisplay, alertTier, evaluateEws, type EwsVisit } from "@/lib/domain/ews";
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

type Point = Pick<EwsVisit, "weightKg" | "z">;
const visit = (lhfa: number | null, wflh: number | null = 0, weightKg: number | null = null): Point => ({
  weightKg,
  z: { lhfa, wfa: null, wflh },
});
/** Satu kunjungan per bulan kalender, mulai usia `startMonths` bulan. */
const monthly = (points: Point[], startMonths = 14): EwsVisit[] =>
  points.map((p, i) => ({
    ...p,
    measuredOn: `2026-${String(i + 1).padStart(2, "0")}-15`,
    ageDays: Math.ceil((startMonths + i) * 30.4375) + 1,
  }));
const run = (points: Point[], sex: "L" | "P" = "L", startMonths = 14) =>
  evaluateEws(monthly(points, startMonths), false, sex);
const codes = (points: Point[]) => run(points).map((a) => a.ruleCode);
const kg = (...weights: (number | null)[]) => weights.map((k) => visit(0, 0, k));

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
  it("Z_NEAR_MINUS2 (O-02, sudah diputuskan)", () => {
    expect(codes([visit(-1.51)])).toEqual(["Z_NEAR_MINUS2"]);
    expect(codes([visit(-1.5)])).toEqual([]);
    const [alert] = run([visit(-1.6)]);
    expect(alert?.provisional).toBe(false);
    expect(alert?.reason).not.toContain("sementara");
  });
  it("BB/U ikut memicu (O-14)", () => {
    const wfa = (z: number): Point => ({ weightKg: null, z: { lhfa: null, wfa: z, wflh: null } });
    expect(codes([wfa(-2.1)])).toEqual(["CLS_RISIKO"]);
    expect(codes([wfa(-1.6)])).toEqual(["Z_NEAR_MINUS2"]);
  });
  it("Z_CROSS saat garis −1 dipotong ke bawah (O-02)", () => {
    expect(codes([visit(-0.9), visit(-1.1)])).toEqual(["Z_CROSS"]);
    expect(codes([visit(-1), visit(-1.01)])).toEqual(["Z_CROSS"]);
    expect(codes([visit(-1.01), visit(-1.4)])).toEqual([]);
    expect(codes([visit(0.4), visit(0)])).toEqual([]);
    expect(codes([visit(-1.2), visit(-0.8)])).toEqual([]);
    expect(codes([visit(null), visit(-1.4)])).toEqual([]);
  });
  it("Z_DROP ≥ 1 SD (AAP 2026, D-040) pada BB/U dan BB/TB bila tidak memotong garis, bersumber", () => {
    const both = (z: number): Point => ({ weightKg: null, z: { lhfa: null, wfa: z, wflh: z } });
    expect(codes([both(1.2), both(0.2)])).toEqual(["Z_DROP", "Z_DROP"]);
    expect(codes([both(1.2), both(0.21)])).toEqual([]);
    expect(codes([both(0.4), both(-0.1)])).toEqual([]);
    expect(codes([both(-0.6), both(-1.7)])).toEqual(["Z_NEAR_MINUS2", "Z_CROSS", "Z_NEAR_MINUS2", "Z_CROSS"]);
    const [alert] = run([both(1.2), both(0)]);
    expect(alert?.reason).toContain("+1,20 SD ke 0,00 SD");
    expect(alert?.reason).toContain("AAP");
    expect(alert?.provisional).toBe(false);
  });
  it("Z_DROP tidak berlaku untuk PB/U–TB/U (kriteria AAP hanya berat)", () => {
    expect(codes([visit(1.2), visit(0)])).toEqual([]);
  });
  it("Z_CROSS memakai garis terendah yang dipotong dan tetap sementara", () => {
    const alerts = run([visit(-0.9), visit(-2.2)]);
    expect(alerts.map((a) => a.ruleCode)).toEqual(["CLS_RISIKO", "Z_CROSS"]);
    const cross = alerts.find((a) => a.ruleCode === "Z_CROSS");
    expect(cross?.title).toContain("garis −2 SD");
    expect(cross?.reason).toContain("−0,90 SD ke −2,20 SD");
    expect(cross?.provisional).toBe(true);
  });
  it("BB tidak naik memakai KBM (O-03)", () => {
    // Usia 14–16 bulan: KBM 200 g.
    expect(codes(kg(9, 9.2))).toEqual([]);
    expect(codes(kg(9, 9.19))).toEqual(["WT_NOT_GAIN_1X"]);
    expect(codes(kg(9, 9.02))).toEqual(["WT_NOT_GAIN_1X"]);
    expect(codes(kg(9, 9.1, 9.2))).toEqual(["WT_NOT_GAIN_2X"]);
    expect(codes(kg(8.8, 9, 9.1))).toEqual(["WT_NOT_GAIN_1X"]);
    expect(codes(kg(9, 9, 9.2))).toEqual([]);
    expect(codes(kg(9))).toEqual([]);
    expect(codes(kg(9, null, 9))).toEqual([]);
    expect(codes(kg(8, 9, 9, 9))).toEqual(["WT_NOT_GAIN_2X"]);
  });
  it("BB tidak naik 1× maupun 2× = peringatan kuning, bukan rujukan (D-042)", () => {
    expect(run(kg(9, 9)).map((a) => [a.level, alertTier(a.ruleCode)])).toEqual([["waspada", "peringatan"]]);
    expect(run(kg(9, 9, 9)).map((a) => [a.level, alertTier(a.ruleCode)])).toEqual([["waspada", "peringatan"]]);
  });
  it("KBM per jenis kelamin dan usia", () => {
    // Bulan ke-3: laki-laki 600 g, perempuan 900 g (KMS Buku KIA, dibaca tim).
    const at3 = (sex: "L" | "P") => run(kg(5, 5.7), sex, 2).map((a) => a.ruleCode);
    expect(at3("L")).toEqual([]);
    expect(at3("P")).toEqual(["WT_NOT_GAIN_1X"]);
    // Perempuan bulan 0 tidak punya KBM, jadi tidak dinilai.
    expect(evaluateEws(monthly(kg(3, 3), 0).map((v, i) => ({ ...v, ageDays: i * 20 })), false, "P")).toEqual([]);
  });
  it("tidak dinilai bila bukan penimbangan bulan lalu", () => {
    const [a, b] = monthly(kg(9, 9));
    expect(evaluateEws([a!, { ...b!, measuredOn: "2026-03-15" }], false, "L")).toEqual([]);
    expect(evaluateEws([a!, { ...b!, measuredOn: "2026-01-30" }], false, "L")).toEqual([]);
  });
  it("usia > 24 bulan memakai KBM sementara", () => {
    const [alert] = run(kg(12, 12.1), "L", 30);
    expect(alert?.ruleCode).toBe("WT_NOT_GAIN_1X");
    expect(alert?.provisional).toBe(true);
  });
  it("alasan BB menampilkan deret angka dan KBM", () => {
    const [alert] = run(kg(9, 9, 9));
    expect(alert?.reason).toContain("BB 9,0 → 9,0 → 9,0 kg");
    expect(alert?.reason).toContain("KBM 200 g");
  });
  it("urut rujukan dulu (bahaya, risiko), lalu peringatan", () => {
    const alerts = evaluateEws(monthly([visit(-1, 0, 9), visit(-1.2, 0, 9), visit(-2.4, -3.2, 9)]), true, "L");
    expect(alerts.map((a) => a.level)).toEqual(["bahaya", "risiko", "waspada", "waspada", "waspada"]);
    expect(alerts.map((a) => alertTier(a.ruleCode))).toEqual(["rujukan", "rujukan", "peringatan", "peringatan", "peringatan"]);
  });
  it("baris lama tampil dengan judul tingkat dan saran terbaru (D-042)", () => {
    const old = alertDisplay({ ruleCode: "WT_NOT_GAIN_2X", title: "Risiko · BB tidak naik 2× berturut-turut", recommendation: "lama" });
    expect(old.title).toBe("Peringatan · BB tidak naik 2× berturut-turut");
    expect(old.recommendation).toBe(clinicalRules.ews.recommendations.WT_NOT_GAIN_2X);
    expect(alertDisplay({ ruleCode: "CLS_RISIKO", title: "Pendek · PB/U −2,19 SD", recommendation: "lama" }).title).toBe(
      "Pendek · PB/U −2,19 SD",
    );
  });
  it("kategori tidak normal (z < −2) = rujukan, sisanya peringatan", () => {
    expect(alertTier("CLS_BAHAYA")).toBe("rujukan");
    expect(alertTier("CLS_RISIKO")).toBe("rujukan");
    for (const code of ["Z_NEAR_MINUS2", "Z_CROSS", "Z_DROP", "WT_NOT_GAIN_1X", "WT_NOT_GAIN_2X"]) {
      expect(alertTier(code)).toBe("peringatan");
    }
  });
});

const healthy: PrenatalInput = { muacCm: 25, hbGdl: 12, heightCm: 155, ageYears: 25, gravida: 2, intervalMonths: 30 };
const factors = (patch: Partial<PrenatalInput>) => evaluatePrenatal({ ...healthy, ...patch }).triggered.map((f) => f.code);

describe("skor prenatal", () => {
  it("tanpa faktor", () => expect(factors({})).toEqual([]));
  it.each<[Partial<PrenatalInput>, string[]]>([
    [{ muacCm: 23.4 }, ["MUAC"]], [{ muacCm: 23.5 }, []],
    [{ hbGdl: 10.9 }, ["HB"]], [{ hbGdl: 11 }, []],
    [{ heightCm: 144.9 }, ["HEIGHT"]], [{ heightCm: 145 }, []],
    [{ ageYears: 19 }, ["AGE"]], [{ ageYears: 20 }, []], [{ ageYears: 35 }, []], [{ ageYears: 36 }, ["AGE"]],
    [{ intervalMonths: 24 }, ["INTERVAL"]], [{ intervalMonths: 25 }, []],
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

const fed: FeedingAnswers = {
  groups: [1, 2, 5, 6, 7],
  mealsYesterday: 4,
  milkFeeds: 0,
  sweetDrink: false,
  unhealthyFood: false,
  foodInsecure: false,
  recentIllness: false,
};
const feeding = (patch: Partial<FeedingAnswers>, months = 10) =>
  evaluateFeeding({ ...fed, ...patch }, months).map((r) => r.ruleCode);

describe("rekomendasi praktik makan (IYCF 2021)", () => {
  it("tidak ada aturan terpicu", () => expect(feeding({})).toEqual([]));
  it("keragaman rendah hanya 6–23 bulan", () => {
    expect(feeding({ groups: [1, 2, 5, 7] })).toEqual(["MDD_LOW"]);
    expect(feeding({ groups: [2, 5, 7] }, 30)).toEqual([]);
  });
  it("EFF: telur/daging/ikan/unggas; susu tidak dihitung", () => {
    expect(feeding({ groups: [1, 2, 3, 4, 7, 8] })).toEqual(["NO_ANIMAL"]);
    expect(feeding({ groups: [1, 2, 3, 6, 7] })).toEqual([]);
    expect(feeding({ groups: [1] }, 4)).toEqual([]);
  });
  it("MMF anak yang masih menyusu (ASI dipilih)", () => {
    expect(feeding({ mealsYesterday: 1 }, 7)).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ mealsYesterday: 2 }, 7)).toEqual([]);
    expect(feeding({ mealsYesterday: 2 }, 9)).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ mealsYesterday: 3 }, 23)).toEqual([]);
    expect(feeding({ mealsYesterday: null })).toEqual([]);
  });
  it("MMF anak yang tidak menyusu: ≥ 4 kali termasuk susu, minimal 1 kali makan", () => {
    const noBreast = [2, 5, 6, 7, 8] as FeedingAnswers["groups"];
    expect(feeding({ groups: noBreast, mealsYesterday: 3, milkFeeds: 0 })).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ groups: noBreast, mealsYesterday: 2, milkFeeds: 2 })).toEqual([]);
    expect(feeding({ groups: noBreast, mealsYesterday: 0, milkFeeds: 5 })).toEqual(["MEAL_FREQ_LOW"]);
    expect(feeding({ groups: noBreast, mealsYesterday: 2, milkFeeds: null })).toEqual([]);
    // Jawaban lama tanpa kolom susu tidak dinilai.
    expect(feeding({ groups: noBreast, mealsYesterday: 1, milkFeeds: undefined })).toEqual([]);
  });
  it("ZVF, SwB, UFC hanya 6–23 bulan", () => {
    expect(feeding({ groups: [1, 2, 3, 5, 6] })).toEqual(["ZERO_VEG_FRUIT"]);
    expect(feeding({ sweetDrink: true, unhealthyFood: true })).toEqual(["SWEET_DRINK", "UNHEALTHY_FOOD"]);
    expect(feeding({ groups: [2, 5], sweetDrink: true }, 30)).toEqual([]);
  });
  it("sumber dan label sementara per aturan", () => {
    const all = evaluateFeeding({ ...fed, sweetDrink: true, foodInsecure: true, recentIllness: true }, 10);
    expect(all.map((r) => [r.ruleCode, r.provisional])).toEqual([
      ["SWEET_DRINK", false],
      ["FOOD_INSECURE", true],
      ["RECENT_ILLNESS", false],
    ]);
    expect(all.every((r) => r.source)).toBe(true);
  });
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
