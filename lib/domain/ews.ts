import { clinicalRules, type Indicator } from "@/config/clinical-rules";
import { ageMonths } from "./age";
import { classify, indicatorLabel, indicatorLongLabel } from "./classify";
import { formatNumber, formatWeight, formatZ } from "./format";
import type { Sex } from "./who-tables";

export type AlertLevel = "waspada" | "risiko" | "bahaya";
export type RuleCode = keyof typeof clinicalRules.ews.recommendations;

export type EwsVisit = {
  measuredOn: string;
  ageDays: number;
  weightKg: number | null;
  z: Record<Indicator, number | null>;
};

export type EwsAlert = {
  ruleCode: RuleCode;
  level: AlertLevel;
  title: string;
  reason: string;
  recommendation: string;
  provisional: boolean;
};

const ORDER: Record<AlertLevel, number> = { bahaya: 0, risiko: 1, waspada: 2 };

/**
 * D-042 (masukan dr. Rahmah, 11 Des 2026): dua tingkat urgensi.
 * - "rujukan" (merah): kategori sudah tidak normal (z < −2: pendek, sangat pendek, gizi kurang/buruk, BB kurang/
 *   sangat kurang); perlu tata laksana medis atau rujukan, bukan sekadar konseling.
 * - "peringatan" (kuning): masih normal tetapi mendekati batas, garis turun, atau BB tidak naik (termasuk 2× berturut-
 *   turut); ditangani di Posyandu/Puskesmas lewat edukasi dan tambahan protein hewani.
 * Ditentukan dari kode aturan supaya peringatan lama di database ikut terbagi benar.
 */
export type AlertTier = "rujukan" | "peringatan";
const REFERRAL_RULES: readonly string[] = ["CLS_BAHAYA", "CLS_RISIKO"];
export const alertTier = (ruleCode: string): AlertTier => (REFERRAL_RULES.includes(ruleCode) ? "rujukan" : "peringatan");
export const TIER_LABEL: Record<AlertTier, string> = {
  rujukan: "Perlu tata laksana / rujukan",
  peringatan: "Peringatan",
};

/**
 * Judul dan saran yang ditampilkan untuk baris peringatan yang tersimpan. Baris dari sebelum D-042 masih berawalan
 * "Risiko · " / "Waspada · " dan memuat saran lama; tampilan mengikuti tingkat dan saran terbaru tanpa mengubah data.
 */
export function alertDisplay(alert: { ruleCode: string; title: string; recommendation: string }) {
  const recommendations: Record<string, string> = clinicalRules.ews.recommendations;
  const title =
    alertTier(alert.ruleCode) === "peringatan" ? alert.title.replace(/^(Risiko|Waspada) · /, "Peringatan · ") : alert.title;
  return { title, recommendation: recommendations[alert.ruleCode] ?? alert.recommendation };
}

/** KBM (gram) untuk usia bulan saat ditimbang; null bila tabel tidak punya nilai. */
export function minimumGain(sex: Sex, months: number): { grams: number; provisional: boolean } | null {
  const { kbm, after24 } = clinicalRules.ews.weightGain;
  if (months > 24) return after24;
  const band = kbm[sex].find((b) => months >= b.minMonths && months <= b.maxMonths);
  return band ? { grams: band.grams, provisional: false } : null;
}

function monthIndex(date: string): number {
  return Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7));
}

type Gain = { gained: boolean; grams: number; kbm: number; provisional: boolean };

/** Kenaikan BB terhadap penimbangan bulan lalu (KMS); null bila tidak bisa dinilai. */
export function weightGain(sex: Sex, from: EwsVisit | undefined, to: EwsVisit | undefined): Gain | null {
  if (!from || !to || from.weightKg === null || to.weightKg === null) return null;
  if (monthIndex(to.measuredOn) - monthIndex(from.measuredOn) !== 1) return null;
  const min = minimumGain(sex, ageMonths(to.ageDays));
  if (!min) return null;
  const grams = Math.round((to.weightKg - from.weightKg) * 1000);
  return { gained: grams >= min.grams, grams, kbm: min.grams, provisional: min.provisional };
}

/** `visits` urut dari terlama; elemen terakhir adalah kunjungan yang dinilai. */
export function evaluateEws(visits: readonly EwsVisit[], usesHeight: boolean, sex: Sex): EwsAlert[] {
  const current = visits.at(-1);
  if (!current) return [];
  const previous = visits.at(-2);
  const { ews } = clinicalRules;
  const alerts: EwsAlert[] = [];
  const add = (ruleCode: RuleCode, level: AlertLevel, title: string, reason: string, provisional: boolean) =>
    alerts.push({ ruleCode, level, title, reason, recommendation: ews.recommendations[ruleCode], provisional });

  for (const indicator of ews.indicators) {
    const z = current.z[indicator];
    if (z === null) continue;
    const label = indicatorLabel(indicator, usesHeight);
    const longLabel = indicatorLongLabel(indicator, usesHeight);
    const name = longLabel.charAt(0).toUpperCase() + longLabel.slice(1);
    const { status, label: category } = classify(indicator, z);

    if (status === "bahaya" || status === "risiko") {
      const limit = status === "bahaya" ? "−3" : "−2";
      add(
        status === "bahaya" ? "CLS_BAHAYA" : "CLS_RISIKO",
        status,
        `${category} · ${label} ${formatZ(z)}`,
        `${name} ${formatZ(z)}, di bawah ${limit} SD (${clinicalRules.classification.source}).`,
        false,
      );
    } else if (z < ews.nearMinus2.value) {
      add(
        "Z_NEAR_MINUS2",
        "waspada",
        `Peringatan · ${label} mendekati −2 SD`,
        `${label} ${formatZ(z)}, di bawah ${formatNumber(ews.nearMinus2.value)} SD${ews.nearMinus2.provisional ? " (ambang sementara)" : ""}.`,
        ews.nearMinus2.provisional,
      );
    }

    const prevZ = previous?.z[indicator] ?? null;
    // Garis terendah yang dipotong ke bawah sejak kunjungan lalu.
    const crossed = prevZ === null ? undefined : ews.zCross.lines.filter((line) => prevZ >= line && z < line).at(-1);
    if (prevZ !== null && crossed !== undefined) {
      const line = formatNumber(crossed, 0);
      add(
        "Z_CROSS",
        "waspada",
        `Peringatan · ${label} memotong garis ${line} SD`,
        `Turun dari ${formatZ(prevZ)} ke ${formatZ(z)} sejak kunjungan lalu, memotong garis ${line} SD (${ews.zCross.source}${ews.zCross.provisional ? "; pilihan garis sementara" : ""}).`,
        ews.zCross.provisional,
      );
    } else if (
      prevZ !== null &&
      (ews.zDrop.indicators as readonly string[]).includes(indicator) &&
      prevZ - z >= ews.zDrop.value - 1e-9
    ) {
      // Satu peringatan tren per indikator: Z_CROSS didahulukan dari Z_DROP.
      add(
        "Z_DROP",
        "waspada",
        `Peringatan · ${label} turun ${formatNumber(prevZ - z, 2)} SD`,
        `Turun dari ${formatZ(prevZ)} ke ${formatZ(z)} sejak kunjungan lalu (≥ ${formatNumber(ews.zDrop.value, 0)} SD; ${ews.zDrop.source}).`,
        ews.zDrop.provisional,
      );
    }
  }

  const last = weightGain(sex, visits.at(-2), current);
  if (last && !last.gained) {
    const before = weightGain(sex, visits.at(-3), visits.at(-2));
    const twice = before !== null && !before.gained;
    const series = (twice ? visits.slice(-3) : visits.slice(-2)).map((v) => formatWeight(v.weightKg ?? 0));
    const change = last.grams >= 0 ? `naik ${last.grams} g` : `turun ${-last.grams} g`;
    add(
      twice ? "WT_NOT_GAIN_2X" : "WT_NOT_GAIN_1X",
      "waspada",
      twice ? "Peringatan · BB tidak naik 2× berturut-turut" : "Peringatan · BB tidak naik",
      `BB ${series.join(" → ")} kg; bulan ini ${change}, di bawah KBM ${last.kbm} g (${ews.weightGain.source}).`,
      last.provisional || (twice && before.provisional),
    );
  }

  return alerts.sort((a, b) => ORDER[a.level] - ORDER[b.level]);
}
