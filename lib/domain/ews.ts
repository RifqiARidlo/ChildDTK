import { clinicalRules, type Indicator } from "@/config/clinical-rules";
import { classify, indicatorLabel, indicatorLongLabel } from "./classify";
import { formatNumber, formatWeight, formatZ } from "./format";

export type AlertLevel = "waspada" | "risiko" | "bahaya";
export type RuleCode = keyof typeof clinicalRules.ews.recommendations;

export type EwsVisit = { weightKg: number | null; z: Record<Indicator, number | null> };

export type EwsAlert = {
  ruleCode: RuleCode;
  level: AlertLevel;
  title: string;
  reason: string;
  recommendation: string;
  provisional: boolean;
};

const EPS = 1e-9;
const ORDER: Record<AlertLevel, number> = { bahaya: 0, risiko: 1, waspada: 2 };

/** `visits` urut dari terlama; elemen terakhir adalah kunjungan yang dinilai. */
export function evaluateEws(visits: readonly EwsVisit[], usesHeight: boolean): EwsAlert[] {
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
        `Waspada · ${label} mendekati −2 SD`,
        `${label} ${formatZ(z)}, di bawah ${formatNumber(ews.nearMinus2.value)} SD (ambang sementara).`,
        ews.nearMinus2.provisional,
      );
    }

    const prevZ = previous?.z[indicator] ?? null;
    if (prevZ !== null && prevZ - z >= ews.zDrop.value - EPS) {
      add(
        "Z_DROP",
        "waspada",
        `Waspada · ${label} turun ${formatNumber(prevZ - z, 2)} SD`,
        `Turun dari ${formatZ(prevZ)} ke ${formatZ(z)} sejak kunjungan lalu (ambang sementara ${formatNumber(ews.zDrop.value)} SD).`,
        ews.zDrop.provisional,
      );
    }
  }

  const [w0, w1, w2] = visits.slice(-3).map((v) => v.weightKg);
  if (w0 != null && w1 != null && w2 != null) {
    const { minGainKg, provisional } = ews.weightGainDefinition;
    const gained = (from: number, to: number) => to - from > minGainKg + EPS;
    if (!gained(w0, w1) && !gained(w1, w2)) {
      add(
        "WT_NOT_GAIN_2X",
        "waspada",
        "Waspada · BB tidak naik 2×",
        `BB ${[w0, w1, w2].map(formatWeight).join(" → ")} kg pada 3 kunjungan terakhir (definisi "naik" masih sementara).`,
        provisional,
      );
    }
  }

  return alerts.sort((a, b) => ORDER[a.level] - ORDER[b.level]);
}
