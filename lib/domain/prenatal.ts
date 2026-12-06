import { clinicalRules } from "@/config/clinical-rules";
import { formatNumber } from "./format";

export type PrenatalInput = {
  muacCm: number | null;
  hbGdl: number | null;
  heightCm: number | null;
  ageYears: number | null;
  /** 1 = kehamilan pertama, sehingga jarak kehamilan tidak berlaku. */
  gravida: number | null;
  intervalMonths: number | null;
};

export type PrenatalFactor = {
  code: "MUAC" | "HB" | "HEIGHT" | "AGE" | "INTERVAL";
  label: string;
  threshold: string;
  source: string;
  provisional: boolean;
};

export type PrenatalResult = {
  triggered: PrenatalFactor[];
  missing: string[];
  notApplicable: string[];
  totalFactors: number;
};

export const PRENATAL_FACTOR_COUNT = 5;

const tentative = (rule: { provisional: boolean }) => (rule.provisional ? "ambang sementara " : "");

export function evaluatePrenatal(input: PrenatalInput): PrenatalResult {
  const { muac, hb, height, age, interval } = clinicalRules.prenatal;
  const triggered: PrenatalFactor[] = [];
  const missing: string[] = [];
  const notApplicable: string[] = [];
  const add = (
    code: PrenatalFactor["code"],
    label: string,
    threshold: string,
    rule: { source: string; provisional: boolean },
  ) => triggered.push({ code, label, threshold, source: rule.source, provisional: rule.provisional });

  if (input.heightCm === null) missing.push("tinggi badan ibu");
  else if (input.heightCm < height.minCm) {
    const value = formatNumber(input.heightCm, Number.isInteger(input.heightCm) ? 0 : 1);
    add("HEIGHT", `Tinggi badan ibu ${value} cm`, `di bawah ${tentative(height)}${height.minCm} cm`, height);
  }

  if (input.muacCm === null) missing.push("LILA");
  else if (input.muacCm < muac.minCm) {
    add("MUAC", `LILA ${formatNumber(input.muacCm)} cm`, `< ${formatNumber(muac.minCm)} cm (risiko KEK)`, muac);
  }

  if (input.hbGdl === null) missing.push("Hb");
  else if (input.hbGdl < hb.minGdl) {
    add("HB", `Hb ${formatNumber(input.hbGdl)} g/dL`, `< ${hb.minGdl} g/dL (anemia kehamilan)`, hb);
  }

  if (input.ageYears === null) missing.push("usia ibu");
  else if (input.ageYears < age.minYears || input.ageYears > age.maxYears) {
    const range = `${age.minYears}–${age.maxYears}`;
    add("AGE", `Usia ibu ${input.ageYears} tahun`, `di luar ${tentative(age)}${range} tahun`, age);
  }

  if (input.gravida === 1) notApplicable.push("jarak kehamilan (kehamilan pertama)");
  else if (input.intervalMonths === null) missing.push("jarak kehamilan");
  else if (input.intervalMonths <= interval.maxRiskMonths) {
    const threshold = `≤ ${tentative(interval)}${interval.maxRiskMonths} bulan`;
    add("INTERVAL", `Jarak kehamilan ${input.intervalMonths} bulan`, threshold, interval);
  }

  return { triggered, missing, notApplicable, totalFactors: PRENATAL_FACTOR_COUNT };
}
