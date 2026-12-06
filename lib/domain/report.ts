import { clinicalRules, type Indicator, type StatusLevel } from "@/config/clinical-rules";
import { ageMonths } from "./age";

/** Satu baris laporan: anak di wilayah petugas + pengukuran terakhirnya di bulan laporan (bila ada). */
export type ReportRow = {
  name: string;
  sex: "L" | "P";
  birthDate: string;
  motherName: string;
  measurement: {
    measuredOn: string;
    ageDays: number;
    weightKg: number | null;
    lengthHeightCm: number | null;
    position: "recumbent" | "standing";
    z: Record<Indicator, number | null>;
    categories: Record<Indicator, { label: string; status: string } | null>;
  } | null;
  openAlerts: { level: "waspada" | "risiko" | "bahaya"; title: string }[];
};

export const REPORT_INDICATORS: readonly { key: Indicator; label: string }[] = [
  { key: "lhfa", label: "PB/U–TB/U" },
  { key: "wfa", label: "BB/U" },
  { key: "wflh", label: "BB/PB–BB/TB" },
];

export type ReportSummary = {
  total: number;
  measured: number;
  /** Jumlah anak per kategori, urut seperti tabel kategori Permenkes 2/2020. */
  categories: Record<Indicator, { label: string; status: StatusLevel; count: number }[]>;
  alerts: Record<"bahaya" | "risiko" | "waspada", number>;
};

export function summarizeReport(rows: readonly ReportRow[]): ReportSummary {
  const measured = rows.filter((r) => r.measurement);
  const categories = Object.fromEntries(
    REPORT_INDICATORS.map(({ key }) => [
      key,
      clinicalRules.classification.bands[key].map((band) => ({
        label: band.label,
        status: band.status,
        count: measured.filter((r) => r.measurement?.categories[key]?.label === band.label).length,
      })),
    ]),
  ) as ReportSummary["categories"];
  const alerts = { bahaya: 0, risiko: 0, waspada: 0 };
  for (const row of rows) for (const a of row.openAlerts) alerts[a.level] += 1;
  return { total: rows.length, measured: measured.length, categories, alerts };
}

/** Angka gaya Indonesia (koma desimal, tanpa tanda minus tipografis) agar terbaca Excel berbahasa Indonesia. */
function csvNumber(value: number | null, decimals: number): string {
  return value === null ? "" : value.toFixed(decimals).replace(".", ",");
}

/** Kutip setiap sel; teks yang diawali karakter rumus diberi apostrof (cegah CSV injection). */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function reportCsv(rows: readonly ReportRow[]): string {
  const header = [
    "Nama anak",
    "Jenis kelamin",
    "Tanggal lahir",
    "Nama ibu",
    "Tanggal ukur",
    "Usia (bulan)",
    "BB (kg)",
    "PB/TB (cm)",
    "Posisi ukur",
    ...REPORT_INDICATORS.flatMap(({ label }) => [`z ${label}`, `Kategori ${label}`]),
    "Peringatan terbuka",
  ];
  const lines = rows.map((r) => {
    const m = r.measurement;
    const text = [r.name, r.sex === "L" ? "Laki-laki" : "Perempuan", r.birthDate, r.motherName].map(csvCell);
    const measured = m
      ? [
          csvCell(m.measuredOn),
          csvNumber(ageMonths(m.ageDays), 0),
          csvNumber(m.weightKg, 2),
          csvNumber(m.lengthHeightCm, 1),
          csvCell(m.position === "recumbent" ? "Berbaring" : "Berdiri"),
          ...REPORT_INDICATORS.flatMap(({ key }) => [csvNumber(m.z[key], 2), csvCell(m.categories[key]?.label ?? "")]),
        ]
      : ["", "", "", "", "", ...REPORT_INDICATORS.flatMap(() => ["", ""])];
    return [...text, ...measured, csvCell(r.openAlerts.map((a) => a.title).join("; "))].join(";");
  });
  // BOM agar Excel membaca UTF-8; pemisah titik koma sesuai pengaturan regional Indonesia.
  return `﻿${[header.map(csvCell).join(";"), ...lines].join("\r\n")}\r\n`;
}
