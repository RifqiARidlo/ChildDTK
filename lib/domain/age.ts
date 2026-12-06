import { clinicalRules } from "@/config/clinical-rules";

const DAY_MS = 86_400_000;
const DAYS_PER_MONTH = 30.4375;

function parts(date: string): [number, number, number] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new RangeError(`Tanggal tidak valid: ${date}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Ubah "YYYY-MM-DD" menjadi nomor hari UTC. Melempar bila tanggal tidak valid. */
export function toDayNumber(date: string): number {
  const [y, m, d] = parts(date);
  const ms = Date.UTC(y, m - 1, d);
  if (new Date(ms).toISOString().slice(0, 10) !== date) {
    throw new RangeError(`Tanggal tidak valid: ${date}`);
  }
  return ms / DAY_MS;
}

export function addDays(date: string, days: number): string {
  return new Date((toDayNumber(date) + days) * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return toDayNumber(to) - toDayNumber(from);
}

/** Usia pengukuran dalam hari. Ditolak bila < 0 atau > 1856 hari. */
export function ageInDays(birthDate: string, measuredOn: string): number {
  const days = daysBetween(birthDate, measuredOn);
  if (days < 0) throw new RangeError("Tanggal ukur sebelum tanggal lahir.");
  if (days > clinicalRules.measurement.maxAgeDays) {
    throw new RangeError("Usia di atas batas standar WHO (60 bulan).");
  }
  return days;
}

/** Bulan penuh untuk tampilan. */
export function ageMonths(ageDays: number): number {
  return Math.floor(ageDays / DAYS_PER_MONTH);
}

/** Usia kalender (bulan + sisa hari) untuk judul layar K-02. */
export function calendarAge(birthDate: string, onDate: string): { months: number; days: number } {
  const [by, bm, bd] = parts(birthDate);
  const [oy, om, od] = parts(onDate);
  let months = (oy - by) * 12 + (om - bm);
  if (od < bd) months -= 1;
  const monthIndex = bm - 1 + months;
  const lastDay = new Date(Date.UTC(by, monthIndex + 1, 0)).getUTCDate();
  const anchor = Date.UTC(by, monthIndex, Math.min(bd, lastDay)) / DAY_MS;
  return { months, days: toDayNumber(onDate) - anchor };
}

export function fullYears(birthDate: string, onDate: string): number {
  return Math.floor(calendarAge(birthDate, onDate).months / 12);
}

export type GestationalAge = { weeks: number; trimester: 1 | 2 | 3; dueDate: string; progress: number };

/** Usia kehamilan dari HPHT (minggu penuh). null bila HPHT di masa depan. */
export function gestationalAge(lmpDate: string, onDate: string): GestationalAge | null {
  const days = daysBetween(lmpDate, onDate);
  if (days < 0) return null;
  const { termDays, trimester1ToWeek, trimester2ToWeek } = clinicalRules.pregnancy;
  const weeks = Math.floor(days / 7);
  return {
    weeks,
    trimester: days <= trimester1ToWeek * 7 ? 1 : days <= trimester2ToWeek * 7 ? 2 : 3,
    dueDate: addDays(lmpDate, termDays),
    progress: Math.min(1, days / termDays),
  };
}
