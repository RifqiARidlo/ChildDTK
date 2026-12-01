import { APP_TIME_ZONE } from "@/config/app";

/** Tanggal (YYYY-MM-DD) sebuah waktu di zona waktu aplikasi. */
export function localDate(instant: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(instant);
}

/** Tanggal hari ini (YYYY-MM-DD) di zona waktu aplikasi. */
export const today = () => localDate(new Date());

function format(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));
}

/** "1 Des 2026" */
export const formatDate = (date: string) => format(date, { day: "numeric", month: "short", year: "numeric" });

/** "1 Des" */
export const formatDayMonth = (date: string) => format(date, { day: "numeric", month: "short" });

/** "Selasa, 1 Des 2026" */
export const formatLongDate = (date: string) =>
  `${format(date, { weekday: "long" })}, ${formatDate(date)}`;
