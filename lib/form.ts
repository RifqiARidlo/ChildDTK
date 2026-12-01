import { z } from "zod";
import { toDayNumber } from "@/lib/domain/age";
import { parseDecimal } from "@/lib/domain/format";
import type { FormState } from "./form-state";

export type { FormState };

export function formValues(data: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) out[key] = value;
  }
  return out;
}

export function invalid(error: z.ZodError, values: Record<string, string>): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }
  return { error: "Periksa lagi isian yang ditandai.", fieldErrors, values };
}

export const zId = z.uuid("Data tidak ditemukan.");

export const zName = (label: string) =>
  z.string().trim().min(2, `${label} minimal 2 huruf.`).max(100, `${label} terlalu panjang.`);

export const zDate = (label: string) =>
  z.string().refine(
    (value) => {
      try {
        toDayNumber(value);
        return true;
      } catch {
        return false;
      }
    },
    { message: `${label} wajib diisi dengan tanggal yang benar.` },
  );

/** Teks desimal ("9,0") → angka, atau null bila kosong. */
export const zOptionalDecimal = (label: string, min: number, max: number) =>
  z
    .string()
    .default("")
    .transform((text, ctx) => {
      if (text.trim() === "") return null;
      const value = parseDecimal(text);
      if (value === null) {
        ctx.addIssue({ code: "custom", message: `${label} harus berupa angka, mis. 9,0.` });
        return z.NEVER;
      }
      if (value < min || value > max) {
        ctx.addIssue({ code: "custom", message: `${label} di luar rentang wajar. Ukur ulang.` });
        return z.NEVER;
      }
      return value;
    });

export const zOptionalInt = (label: string, min: number, max: number) =>
  zOptionalDecimal(label, min, max).refine((v) => v === null || Number.isInteger(v), {
    message: `${label} harus bilangan bulat.`,
  });
