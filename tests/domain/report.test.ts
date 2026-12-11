import { describe, expect, it } from "vitest";
import { formatPercent } from "@/lib/domain/format";
import { previousMonths, reportCsv, reportTrend, summarizeReport, type ReportRow } from "@/lib/domain/report";

const measured: ReportRow = {
  name: "Anak Contoh",
  sex: "L",
  birthDate: "2025-01-10",
  motherName: "Ibu Contoh",
  measurement: {
    measuredOn: "2026-12-01",
    ageDays: 690,
    weightKg: 9.4,
    lengthHeightCm: 78.5,
    position: "recumbent",
    z: { lhfa: -2.31, wfa: -1.6, wflh: -0.42 },
    categories: {
      lhfa: { label: "Pendek", status: "risiko" },
      wfa: { label: "BB normal", status: "normal" },
      wflh: { label: "Gizi baik", status: "normal" },
    },
  },
  openAlerts: [{ ruleCode: "CLS_RISIKO", level: "risiko", title: "Pendek · PB/U −2,31 SD" }],
};
const notMeasured: ReportRow = { ...measured, name: "=SUM(A1)", measurement: null, openAlerts: [] };

describe("laporan Posyandu", () => {
  it("ringkasan menghitung anak, yang diukur, kategori, dan peringatan", () => {
    const s = summarizeReport([measured, notMeasured]);
    expect(s.total).toBe(2);
    expect(s.measured).toBe(1);
    expect(s.categories.lhfa.find((c) => c.label === "Pendek")?.count).toBe(1);
    expect(s.categories.lhfa.find((c) => c.label === "Normal")?.count).toBe(0);
    expect(s.categories.wfa.reduce((n, c) => n + c.count, 0)).toBe(1);
    expect(s.alerts).toEqual({ rujukan: 1, peringatan: 0 });
  });

  it("CSV: BOM, titik koma, koma desimal, kategori teks + z", () => {
    const csv = reportCsv([measured]);
    expect(csv.startsWith("﻿\"Nama anak\";")).toBe(true);
    const row = csv.split("\r\n")[1]!;
    expect(row).toContain('"Anak Contoh";"Laki-laki"');
    expect(row).toContain(";22;9,40;78,5;");
    expect(row).toContain('-2,31;"Pendek"');
  });

  it("CSV menetralkan teks yang diawali karakter rumus", () => {
    const row = reportCsv([notMeasured]).split("\r\n")[1]!;
    expect(row.startsWith(`"'=SUM(A1)"`)).toBe(true);
  });
});

describe("tren laporan", () => {
  it("persentase risiko+bahaya dihitung dari anak yang diukur; null bila belum ada yang diukur", () => {
    const trend = reportTrend([
      { month: "2026-11", summary: summarizeReport([notMeasured]) },
      { month: "2026-12", summary: summarizeReport([measured, { ...measured, measurement: null }]) },
    ]);
    expect(trend[0]!.percent.lhfa).toBeNull();
    expect(trend[1]).toMatchObject({ total: 2, measured: 1, flagged: { lhfa: 1, wfa: 0, wflh: 0 } });
    expect(trend[1]!.percent.lhfa).toBe(100);
    expect(trend[1]!.percent.wfa).toBe(0);
  });

  it("bulan-bulan sebelumnya melewati pergantian tahun", () => {
    expect(previousMonths("2027-02", 4)).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
  });

  it("format persen gaya Indonesia", () => {
    expect(formatPercent(0.125)).toBe("12,5%");
    expect(formatPercent(1 / 3)).toBe("33,3%");
    expect(formatPercent(0.5)).toBe("50%");
  });
});
