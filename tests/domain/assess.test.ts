import { describe, expect, it } from "vitest";
import { assessMeasurement, type AssessInput } from "@/lib/domain/assess";

const base: AssessInput = {
  sex: "L",
  birthDate: "2025-10-01",
  measuredOn: "2026-12-01",
  weightKg: 9,
  lengthHeightCm: 72.1,
  position: "recumbent",
  history: [],
};
const visit = (measuredOn: string, ageDays: number, weightKg: number, lhfa: number) => ({
  measuredOn,
  ageDays,
  weightKg,
  z: { lhfa, wfa: -1, wflh: 0 },
});

describe("assessMeasurement", () => {
  it("menghitung usia, kategori, dan peringatan klasifikasi", () => {
    const r = assessMeasurement(base);
    expect(r.ageDays).toBe(426);
    expect(r.categories.lhfa?.code).toBe("pendek");
    expect(r.alerts.map((a) => a.ruleCode)).toContain("CLS_RISIKO");
    expect(r.flags).toEqual({ lhfa: null, wfa: null, wflh: null });
  });
  it("memakai riwayat untuk BB tidak naik 2×", () => {
    const r = assessMeasurement({ ...base, history: [visit("2026-10-01", 365, 9, -2.2), visit("2026-11-01", 396, 9, -2.2)] });
    expect(r.alerts.map((a) => a.ruleCode)).toContain("WT_NOT_GAIN_2X");
  });
  it("nilai tidak masuk akal diberi flag dan tidak memicu peringatan", () => {
    const r = assessMeasurement({ ...base, weightKg: null, lengthHeightCm: 55 });
    expect(r.flags.lhfa).not.toBeNull();
    expect(r.alerts).toEqual([]);
  });
  it("pengukuran tidak lengkap dan usia tidak valid", () => {
    expect(assessMeasurement({ ...base, weightKg: null }).categories.wfa).toBeNull();
    expect(() => assessMeasurement({ ...base, birthDate: "2027-01-01" })).toThrow(RangeError);
    expect(() => assessMeasurement({ ...base, birthDate: "2020-01-01" })).toThrow(RangeError);
  });
});
