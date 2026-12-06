import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { daysBetween } from "@/lib/domain/age";
import { getTable, lookupLms, parseTable, type Sex, type TableName } from "@/lib/domain/who-tables";
import { adjustLengthHeight, computeZScores, lmsZ, sdValue, weightZ, type Position } from "@/lib/domain/zscore";

const csv = (name: TableName, sex: Sex) =>
  readFileSync(path.join("data/who/csv", `${name}-${sex === "L" ? "boys" : "girls"}.csv`), "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((l) => l.split(",").map(Number));

const names: TableName[] = ["lhfa", "wfa", "wfl", "wfh"];
const sexes: Sex[] = ["L", "P"];

describe("identitas tabel WHO", () => {
  for (const name of names)
    for (const sex of sexes)
      it(`${name} ${sex}: X = M memberi z = 0 dan X = SD(k) memberi z = k di semua baris`, () => {
        for (const row of csv(name, sex)) {
          const lms = lookupLms(getTable(name, sex), row[0]!)!;
          expect(lms).toEqual({ L: row[1], M: row[2], S: row[3] });
          expect(lmsZ(lms.M, lms)).toBeCloseTo(0, 10);
          for (const k of [-3, -2, -1, 1, 2, 3]) expect(lmsZ(sdValue(lms, k), lms)).toBeCloseTo(k, 8);
        }
      });

  for (const name of names)
    for (const sex of sexes)
      it(`${name} ${sex}: SD hasil rumus sama dengan kolom SD terbitan WHO (3 desimal)`, () => {
        for (const row of csv(name, sex)) {
          const lms = lookupLms(getTable(name, sex), row[0]!)!;
          [-3, -2, -1, 0, 1, 2, 3].forEach((k, i) => {
            expect(Math.abs(sdValue(lms, k) - row[5 + i]!)).toBeLessThan(0.0011);
          });
          if (name === "lhfa") continue;
          // Kolom SD4/SD4neg WHO = SD3 ± (SD3 − SD2): membuktikan koreksi > 3 SD.
          expect(Math.abs(weightZ(row[12]!, lms) - 4)).toBeLessThan(0.02);
          expect(Math.abs(weightZ(row[4]!, lms) + 4)).toBeLessThan(0.02);
        }
      });
});

describe("rumus", () => {
  it("L = 0 memakai logaritma", () => {
    const lms = { L: 0, M: 10, S: 0.1 };
    expect(lmsZ(10 * Math.exp(0.2), lms)).toBeCloseTo(2, 10);
    expect(sdValue(lms, 2)).toBeCloseTo(10 * Math.exp(0.2), 10);
  });
  it("koreksi berat kontinu di ±3", () => {
    const lms = lookupLms(getTable("wfa", "L"), 365)!;
    expect(weightZ(sdValue(lms, 3) + 1e-9, lms)).toBeCloseTo(3, 6);
    expect(weightZ(sdValue(lms, -3) - 1e-9, lms)).toBeCloseTo(-3, 6);
  });
  it("interpolasi linear antar baris", () => {
    const t = getTable("wfl", "L");
    const a = lookupLms(t, 70)!;
    const b = lookupLms(t, 70.1)!;
    expect(lookupLms(t, 70.05)!.M).toBeCloseTo((a.M + b.M) / 2, 8);
  });
  it("di luar rentang memberi null", () => {
    const t = getTable("wfl", "L");
    expect(lookupLms(t, 44.9)).toBeNull();
    expect(lookupLms(t, 110.1)).toBeNull();
    expect(lookupLms(t, NaN)).toBeNull();
  });
  it("tabel rusak ditolak", () => {
    expect(() => parseTable("a,b,c,d\n1,x,2,3")).toThrow();
    expect(() => parseTable("a,b,c,d")).toThrow();
  });
});

describe("posisi ukur", () => {
  it.each<[number, Position, number]>([
    [730, "recumbent", 80],
    [730, "standing", 80.7],
    [731, "standing", 80],
    [731, "recumbent", 79.3],
  ])("hari %i posisi %s", (day, position, expected) => {
    expect(adjustLengthHeight(80, day, position)).toBeCloseTo(expected, 10);
  });
});

describe("computeZScores", () => {
  const base = { sex: "L" as Sex, weightKg: 9, lengthHeightCm: 72.1, position: "recumbent" as Position };
  it("memakai BB/PB < 731 hari dan BB/TB setelahnya", () => {
    expect(computeZScores({ ...base, ageDays: 730 }).usesHeight).toBe(false);
    expect(computeZScores({ ...base, ageDays: 731 }).usesHeight).toBe(true);
  });
  it("data kosong memberi null dan alasan", () => {
    const r = computeZScores({ ...base, ageDays: 400, weightKg: null, lengthHeightCm: null });
    for (const key of ["lhfa", "wfa", "wflh"] as const) {
      expect(r[key].z).toBeNull();
      expect(r[key].reason).toBeTruthy();
    }
  });
  it("panjang dan tinggi di luar rentang BB/PB–BB/TB", () => {
    expect(computeZScores({ ...base, ageDays: 1, lengthHeightCm: 44 }).wflh.reason).toContain("45–110");
    const tall = computeZScores({ ...base, ageDays: 1800, lengthHeightCm: 121, position: "standing" });
    expect(tall.wflh.reason).toContain("65–120");
  });
  it("menandai nilai tidak masuk akal", () => {
    const r = computeZScores({ ...base, ageDays: 429, lengthHeightCm: 30, weightKg: 60 });
    expect(r.lhfa.flagged).toBe(true);
    expect(r.wfa.flagged).toBe(true);
    expect(computeZScores({ ...base, ageDays: 429, weightKg: 25 }).wflh.flagged).toBe(true);
  });
  it("usia di luar tabel", () => {
    const r = computeZScores({ ...base, ageDays: 2000 });
    expect(r.lhfa.z).toBeNull();
    expect(r.wfa.z).toBeNull();
  });
  // Nilai dari tests/testthat/test-zscores.R di repo resmi WorldHealthOrganization/anthro.
  it("cocok dengan nilai uji paket resmi WHO anthro", () => {
    const months8 = computeZScores({ ...base, weightKg: null, ageDays: 244, lengthHeightCm: 60 });
    expect(months8.lhfa.z!).toBeCloseTo(-4.81, 1);
    const months9 = computeZScores({ ...base, weightKg: null, ageDays: 274, lengthHeightCm: 60, position: "standing" });
    expect(months9.lhfa.z!).toBeCloseTo(-5.02, 1);
    const boy44d = computeZScores({ ...base, weightKg: null, ageDays: 44, lengthHeightCm: 50 });
    expect(boy44d.lhfa.z!).toBeCloseTo((50 / 56.4833 - 1) / 0.03492, 8);
    const girl1522d = computeZScores({ ...base, sex: "P", weightKg: 17, ageDays: 1522, lengthHeightCm: null });
    expect(girl1522d.wfa.z!.toFixed(2)).toBe("0.24");
  });
});

// Contoh dari dr. Rahmah lewat Zidan (6 Des 2026), dihitung dengan kalkulator "WHO Growth Charts".
// Kasus buatan (BB 8 kg di usia 3 tahun), bukan data pasien.
describe("kasus contoh dr. Rahmah", () => {
  it("laki-laki lahir 6 Sep 2023, diukur 6 Nov 2026, TB 100 cm, BB 8 kg", () => {
    const ageDays = daysBetween("2023-09-06", "2026-11-06");
    const r = computeZScores({ sex: "L", ageDays, weightKg: 8, lengthHeightCm: 100, position: "standing" });
    expect(r.lhfa.z).toBeCloseTo(0.69, 2);
    expect(r.wfa.z).toBeCloseTo(-4.72, 2);
    expect(r.wflh.z).toBeCloseTo(-7.26, 2);
    // WHO Anthro menandai BB/TB < −5 SD sebagai tidak masuk akal; kalkulator tidak memberi tanda.
    expect(r.wflh.flagged).toBe(true);
  });
});

// O-08: aktif otomatis saat tim menaruh file kasus uji.
// Kolom: sex,age_days,weight_kg,length_height_cm,position,z_lhfa,z_wfa,z_wflh
const fixture = "tests/fixtures/who-anthro-cases.csv";
describe.skipIf(!existsSync(fixture))("kasus uji WHO Anthro", () => {
  const rows = existsSync(fixture) ? readFileSync(fixture, "utf8").trim().split(/\r?\n/).slice(1) : [];
  it("minimal 30 kasus", () => expect(rows.length).toBeGreaterThanOrEqual(30));
  it.each(rows)("%s", (row) => {
    const [sex, age, w, lh, position, ...z] = row.split(",");
    const r = computeZScores({
      sex: sex as Sex,
      ageDays: Number(age),
      weightKg: w ? Number(w) : null,
      lengthHeightCm: lh ? Number(lh) : null,
      position: position as Position,
    });
    (["lhfa", "wfa", "wflh"] as const).forEach((key, i) => {
      if (z[i]) expect(Math.abs(r[key].z! - Number(z[i]))).toBeLessThanOrEqual(0.01 + 1e-9);
    });
  });
});
