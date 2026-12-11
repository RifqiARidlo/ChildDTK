import { clinicalRules, type Indicator, type StatusLevel } from "@/config/clinical-rules";
import { alertDisplay, alertTier, type AlertTier } from "./ews";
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
  openAlerts: { ruleCode: string; level: "waspada" | "risiko" | "bahaya"; title: string }[];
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
  /** Jumlah peringatan terbuka per tingkat urgensi (D-042). */
  alerts: Record<AlertTier, number>;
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
  const alerts: Record<AlertTier, number> = { rujukan: 0, peringatan: 0 };
  for (const row of rows) for (const a of row.openAlerts) alerts[alertTier(a.ruleCode)] += 1;
  return { total: rows.length, measured: measured.length, categories, alerts };
}

/** Indikator tren: anak berkategori status `risiko` atau `bahaya` (pita Permenkes 2/2020 di config/clinical-rules.ts). */
export const TREND_INDICATORS: readonly { key: Indicator; label: string; term: string }[] = [
  { key: "lhfa", label: "Pendek dan sangat pendek (PB/U–TB/U)", term: "stunting" },
  { key: "wfa", label: "BB kurang dan sangat kurang (BB/U)", term: "underweight" },
  { key: "wflh", label: "Gizi kurang dan gizi buruk (BB/PB–BB/TB)", term: "wasting" },
];

export type TrendPoint = {
  month: string;
  total: number;
  measured: number;
  /** Jumlah anak risiko/bahaya per indikator; persen null bila belum ada yang diukur. */
  flagged: Record<Indicator, number>;
  percent: Record<Indicator, number | null>;
};

export function reportTrend(months: readonly { month: string; summary: ReportSummary }[]): TrendPoint[] {
  return months.map(({ month, summary }) => {
    const flagged = Object.fromEntries(
      REPORT_INDICATORS.map(({ key }) => [
        key,
        summary.categories[key].filter((c) => c.status === "risiko" || c.status === "bahaya").reduce((n, c) => n + c.count, 0),
      ]),
    ) as Record<Indicator, number>;
    const percent = Object.fromEntries(
      REPORT_INDICATORS.map(({ key }) => [key, summary.measured ? (flagged[key] / summary.measured) * 100 : null]),
    ) as Record<Indicator, number | null>;
    return { month, total: summary.total, measured: summary.measured, flagged, percent };
  });
}

/** `count` bulan berurutan yang berakhir di `month` (YYYY-MM), terlama dulu. */
export function previousMonths(month: string, count: number): string[] {
  const [year, mon] = month.split("-").map(Number) as [number, number];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, mon - 1 - (count - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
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
    return [...text, ...measured, csvCell(r.openAlerts.map((a) => alertDisplay({ ...a, recommendation: "" }).title).join("; "))].join(";");
  });
  // BOM agar Excel membaca UTF-8; pemisah titik koma sesuai pengaturan regional Indonesia.
  return `﻿${[header.map(csvCell).join(";"), ...lines].join("\r\n")}\r\n`;
}
