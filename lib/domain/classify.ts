import { clinicalRules, type CategoryBand, type Indicator } from "@/config/clinical-rules";

export function classify(indicator: Indicator, z: number): CategoryBand {
  const band = clinicalRules.classification.bands[indicator].find((b) =>
    b.inclusive ? z <= b.below : z < b.below,
  );
  if (!band) throw new RangeError(`Z-score tidak valid: ${z}`);
  return band;
}

const LABELS: Record<Indicator, { infant: [string, string]; child: [string, string] }> = {
  lhfa: {
    infant: ["PB/U", "panjang badan menurut umur"],
    child: ["TB/U", "tinggi badan menurut umur"],
  },
  wfa: {
    infant: ["BB/U", "berat badan menurut umur"],
    child: ["BB/U", "berat badan menurut umur"],
  },
  wflh: {
    infant: ["BB/PB", "berat menurut panjang"],
    child: ["BB/TB", "berat menurut tinggi"],
  },
};

export function indicatorLabel(indicator: Indicator, usesHeight: boolean): string {
  return LABELS[indicator][usesHeight ? "child" : "infant"][0];
}

export function indicatorLongLabel(indicator: Indicator, usesHeight: boolean): string {
  return LABELS[indicator][usesHeight ? "child" : "infant"][1];
}
