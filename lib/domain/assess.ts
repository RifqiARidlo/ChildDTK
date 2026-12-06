import type { Indicator } from "@/config/clinical-rules";
import { ageInDays } from "./age";
import { classify } from "./classify";
import { evaluateEws, type EwsAlert, type EwsVisit } from "./ews";
import type { Sex } from "./who-tables";
import { computeZScores, type Position, type ZScores } from "./zscore";

const INDICATORS: readonly Indicator[] = ["lhfa", "wfa", "wflh"];

export type AssessInput = {
  sex: Sex;
  birthDate: string;
  measuredOn: string;
  weightKg: number | null;
  lengthHeightCm: number | null;
  position: Position;
  /** Kunjungan sebelumnya, urut dari terlama. */
  history: readonly EwsVisit[];
};

export type Assessment = {
  ageDays: number;
  scores: ZScores;
  categories: Record<Indicator, { code: string; label: string; status: string } | null>;
  flags: Record<Indicator, string | null>;
  alerts: EwsAlert[];
};

/** Satu jalur hitung untuk simpan pengukuran dan seed: z-score, kategori, flag, peringatan. */
export function assessMeasurement(input: AssessInput): Assessment {
  const ageDays = ageInDays(input.birthDate, input.measuredOn);
  const scores = computeZScores({ ...input, ageDays });
  const categories = {} as Assessment["categories"];
  const flags = {} as Assessment["flags"];
  const z = {} as Record<Indicator, number | null>;
  for (const key of INDICATORS) {
    const r = scores[key];
    const band = r.z === null ? null : classify(key, r.z);
    categories[key] = band && { code: band.code, label: band.label, status: band.status };
    flags[key] = r.flagged ? r.reason : null;
    // Nilai yang tidak masuk akal tidak boleh memicu peringatan klinis.
    z[key] = r.flagged ? null : r.z;
  }
  const alerts = evaluateEws(
    [...input.history, { measuredOn: input.measuredOn, ageDays, weightKg: input.weightKg, z }],
    scores.usesHeight,
    input.sex,
  );
  return { ageDays, scores, categories, flags, alerts };
}
