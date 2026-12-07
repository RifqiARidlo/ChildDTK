/** Aturan log aktivitas (fungsi murni). */

/** Detak dianggap aktif bila ada interaksi dalam 2 menit terakhir dan tab terlihat. */
export const IDLE_AFTER_MS = 2 * 60 * 1000;
/** Batas atas durasi satu tampilan halaman, untuk menahan data aneh. */
export const MAX_VIEW_MS = 4 * 60 * 60 * 1000;
export const RETENTION_DAYS = 180;
/** Jeda tanpa aktivitas yang memulai sesi baru (konvensi umum analitik web). */
export const SESSION_GAP_MS = 30 * 60 * 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Jalur tanpa query/hash, ID diganti `:id`, maksimal 200 karakter. Null bila bukan jalur halaman. */
export function normalizePath(raw: string): string | null {
  const path = raw.split(/[?#]/)[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/api/") || path.startsWith("/_next/")) return null;
  const clean = path
    .split("/")
    .map((seg) => (UUID.test(seg) ? ":id" : seg))
    .join("/")
    .replace(/\/+$/, "");
  return (clean || "/").slice(0, 200);
}

const LABELS: readonly [RegExp, string][] = [
  [/^\/$/, "Halaman awal"],
  [/^\/masuk$/, "Masuk"],
  [/^\/daftar$/, "Daftar"],
  [/^\/isi-piringku$/, "Isi Piringku (publik)"],
  [/^\/sumber$/, "Sumber (publik)"],
  [/^\/ibu\/beranda$/, "Ibu · Beranda"],
  [/^\/ibu\/belajar\/[^/]+\/kuis$/, "Ibu · Kuis"],
  [/^\/ibu\/belajar\/[^/]+$/, "Ibu · Materi"],
  [/^\/ibu\/belajar$/, "Ibu · Belajar"],
  [/^\/ibu\/resep\/[^/]+$/, "Ibu · Detail resep"],
  [/^\/ibu\/resep$/, "Ibu · Resep"],
  [/^\/ibu\/catat$/, "Ibu · Catat makan"],
  [/^\/ibu\/tumbuh$/, "Ibu · Pantau tumbuh"],
  [/^\/ibu\/onboarding$/, "Ibu · Isi data awal"],
  [/^\/kader\/hari-ini$/, "Kader · Hari ini"],
  [/^\/kader\/anak\/tambah$/, "Kader · Tambah anak"],
  [/^\/kader\/anak\/:id\/ukur$/, "Kader · Ukur"],
  [/^\/kader\/anak\/:id\/hasil\/:id$/, "Kader · Hasil ukur"],
  [/^\/kader\/anak\/:id\/praktik-makan$/, "Kader · Praktik makan"],
  [/^\/kader\/anak\/:id$/, "Kader · Detail anak"],
  [/^\/kader\/anak$/, "Kader · Daftar anak"],
  [/^\/kader\/peringatan$/, "Kader · Peringatan"],
  [/^\/kader\/anc/, "Bidan · ANC"],
  [/^\/kader\/laporan$/, "Kader · Laporan"],
  [/^\/kader\/akun$/, "Admin · Kelola akun"],
  [/^\/kader\/arsip$/, "Admin · Arsip anak"],
  [/^\/kader\/aktivitas/, "Admin · Aktivitas"],
];

export function pageLabel(path: string): string {
  return LABELS.find(([re]) => re.test(path))?.[1] ?? path;
}

/** "45 dtk", "3 mnt", "1 jam 5 mnt". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(Math.max(0, ms) / 1000);
  if (seconds < 60) return `${seconds} dtk`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} mnt`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} jam ${rest} mnt` : `${hours} jam`;
}
