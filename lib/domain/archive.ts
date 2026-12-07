/**
 * Hapus data anak oleh kader/bidan = arsip (bisa dipulihkan admin).
 * Hapus permanen hanya oleh admin, dari arsip.
 */
export const ARCHIVE_REASONS = [
  { value: "ganda", label: "Data ganda" },
  { value: "salah", label: "Salah input" },
  { value: "pindah", label: "Pindah wilayah" },
  { value: "lainnya", label: "Lainnya" },
] as const;
export type ArchiveReason = (typeof ARCHIVE_REASONS)[number]["value"];

export const archiveReasonLabel = (value: string | null): string =>
  ARCHIVE_REASONS.find((r) => r.value === value)?.label ?? "Tidak disebut";

/** Konfirmasi dengan mengetik nama anak; spasi berlebih dan huruf besar/kecil diabaikan. */
export function confirmsName(typed: string, name: string): boolean {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLocaleLowerCase("id");
  return norm(typed).length > 0 && norm(typed) === norm(name);
}
