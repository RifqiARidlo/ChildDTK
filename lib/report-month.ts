import { z } from "zod";
import { today } from "@/lib/date";

/** Parameter `bulan` (YYYY-MM); bulan ini bila kosong atau tidak valid. */
export function reportMonth(value: unknown): string {
  const parsed = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .safeParse(value);
  return parsed.success ? parsed.data : today().slice(0, 7);
}

export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
}
