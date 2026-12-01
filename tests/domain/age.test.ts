import { describe, expect, it } from "vitest";
import { addDays, ageInDays, ageMonths, calendarAge, daysBetween, fullYears, gestationalAge, toDayNumber } from "@/lib/domain/age";

describe("usia", () => {
  it("menghitung hari melewati tahun kabisat", () => expect(daysBetween("2024-02-28", "2024-03-01")).toBe(2));
  it("menerima 0 dan 1856 hari, menolak di luar itu", () => {
    expect(ageInDays("2026-12-01", "2026-12-01")).toBe(0);
    expect(ageInDays("2020-01-01", addDays("2020-01-01", 1856))).toBe(1856);
    expect(() => ageInDays("2020-01-01", addDays("2020-01-01", 1857))).toThrow(RangeError);
    expect(() => ageInDays("2026-12-02", "2026-12-01")).toThrow(RangeError);
  });
  it("bulan dibulatkan ke bawah", () => {
    expect(ageMonths(30)).toBe(0);
    expect(ageMonths(31)).toBe(1);
    expect(ageMonths(1826)).toBe(59);
    expect(ageMonths(1827)).toBe(60);
  });
  it("menolak tanggal tidak valid", () => {
    for (const bad of ["2026-02-30", "2026-13-01", "01-12-2026", ""]) expect(() => toDayNumber(bad)).toThrow(RangeError);
    expect(() => calendarAge("x", "2026-12-01")).toThrow(RangeError);
  });
  it("usia kalender seperti contoh Figma K-02", () => {
    expect(calendarAge("2025-09-28", "2026-12-01")).toEqual({ months: 14, days: 3 });
    expect(calendarAge("2026-01-31", "2026-03-01")).toEqual({ months: 1, days: 1 });
  });
  it("usia ibu dalam tahun penuh", () => {
    expect(fullYears("2007-12-02", "2026-12-01")).toBe(18);
    expect(fullYears("2007-12-01", "2026-12-01")).toBe(19);
  });
});

describe("usia kehamilan", () => {
  it("contoh Figma K-05: HPHT 16 Jun 2026 → 24 minggu pada 1 Des 2026", () => {
    const g = gestationalAge("2026-06-16", "2026-12-01");
    expect(g).toMatchObject({ weeks: 24, trimester: 2, dueDate: "2027-03-23" });
  });
  it("batas trimester dan batas progres", () => {
    const at = (days: number) => gestationalAge("2026-01-01", addDays("2026-01-01", days));
    expect(at(97)?.trimester).toBe(1);
    expect(at(98)?.trimester).toBe(2);
    expect(at(195)?.trimester).toBe(2);
    expect(at(196)?.trimester).toBe(3);
    expect(at(300)?.progress).toBe(1);
    expect(at(-1)).toBeNull();
  });
});
