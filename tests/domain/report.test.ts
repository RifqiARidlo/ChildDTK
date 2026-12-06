import { describe, expect, it } from "vitest";
import { reportCsv, summarizeReport, type ReportRow } from "@/lib/domain/report";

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
  openAlerts: [{ level: "risiko", title: "Pendek · PB/U −2,31 SD" }],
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
    expect(s.alerts).toEqual({ bahaya: 0, risiko: 1, waspada: 0 });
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
