import { clinicalRules, type Indicator } from "@/config/clinical-rules";
import { getTable, lookupLms, type Lms, type Sex } from "./who-tables";

export const CALC_VERSION = "zscore-1.0.0";
/** Batas hari antara standar panjang (berbaring) dan tinggi (berdiri). */
export const STANDING_FROM_DAY = 731;
const POSITION_CORRECTION_CM = 0.7;

export type Position = "recumbent" | "standing";

export type MeasurementInput = {
  sex: Sex;
  ageDays: number;
  weightKg: number | null;
  lengthHeightCm: number | null;
  position: Position;
};

export type IndicatorResult = { z: number | null; flagged: boolean; reason: string | null };

export type ZScores = Record<Indicator, IndicatorResult> & {
  adjustedLengthHeightCm: number | null;
  usesHeight: boolean;
};

export function sdValue({ L, M, S }: Lms, k: number): number {
  return L === 0 ? M * Math.exp(S * k) : M * Math.pow(1 + L * S * k, 1 / L);
}

export function lmsZ(x: number, { L, M, S }: Lms): number {
  return L === 0 ? Math.log(x / M) / S : (Math.pow(x / M, L) - 1) / (L * S);
}

/** Z-score indikator berbasis berat dengan koreksi WHO untuk |z| > 3. */
export function weightZ(x: number, lms: Lms): number {
  const z = lmsZ(x, lms);
  if (z > 3) {
    const sd3 = sdValue(lms, 3);
    return 3 + (x - sd3) / (sd3 - sdValue(lms, 2));
  }
  if (z < -3) {
    const sd3 = sdValue(lms, -3);
    return -3 + (x - sd3) / (sdValue(lms, -2) - sd3);
  }
  return z;
}

export function adjustLengthHeight(cm: number, ageDays: number, position: Position): number {
  if (ageDays < STANDING_FROM_DAY) return position === "standing" ? cm + POSITION_CORRECTION_CM : cm;
  return position === "recumbent" ? cm - POSITION_CORRECTION_CM : cm;
}

function result(indicator: Indicator, z: number): IndicatorResult {
  const range = clinicalRules.measurement.flags[indicator];
  const flagged = z < range.min || z > range.max;
  return { z, flagged, reason: flagged ? "Nilai tidak masuk akal. Ukur ulang." : null };
}

const missing = (reason: string): IndicatorResult => ({ z: null, flagged: false, reason });

export function computeZScores(input: MeasurementInput): ZScores {
  const { sex, ageDays, weightKg, lengthHeightCm, position } = input;
  const usesHeight = ageDays >= STANDING_FROM_DAY;
  const adjusted = lengthHeightCm === null ? null : adjustLengthHeight(lengthHeightCm, ageDays, position);
  const lhfaLms = lookupLms(getTable("lhfa", sex), ageDays);
  const wfaLms = lookupLms(getTable("wfa", sex), ageDays);

  let lhfa = missing("Panjang/tinggi badan belum diukur.");
  if (adjusted !== null) {
    lhfa = lhfaLms ? result("lhfa", lmsZ(adjusted, lhfaLms)) : missing("Usia di luar rentang tabel WHO.");
  }

  let wfa = missing("Berat badan belum diukur.");
  if (weightKg !== null) {
    wfa = wfaLms ? result("wfa", weightZ(weightKg, wfaLms)) : missing("Usia di luar rentang tabel WHO.");
  }

  let wflh = missing("Butuh berat dan panjang/tinggi badan.");
  if (weightKg !== null && adjusted !== null) {
    const lms = lookupLms(getTable(usesHeight ? "wfh" : "wfl", sex), adjusted);
    const outOfRange = usesHeight
      ? "Tinggi di luar rentang tabel WHO (65–120 cm)."
      : "Panjang di luar rentang tabel WHO (45–110 cm).";
    wflh = lms ? result("wflh", weightZ(weightKg, lms)) : missing(outOfRange);
  }

  return { lhfa, wfa, wflh, adjustedLengthHeightCm: adjusted, usesHeight };
}
