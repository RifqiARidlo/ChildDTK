import { Baby } from "lucide-react";

/**
 * D-042 (masukan dr. Rahmah): anak lahir prematur butuh usia koreksi sampai 2 tahun, sedangkan grafik dan z-score
 * di aplikasi memakai usia sejak lahir (kurva WHO standar). Tampilkan catatan agar dikonfirmasi ke Sp.A.
 */
export function PretermNotice({ audience = "kader" }: { audience?: "kader" | "ibu" }) {
  return (
    <div className="flex items-start gap-3 rounded-md border-l-4 border-status-waspada-fg bg-status-waspada-bg p-3 type-small">
      <Baby aria-hidden className="mt-0.5 size-5 shrink-0 text-status-waspada-fg" />
      <p>
        <span className="type-body-strong">Anak lahir prematur. </span>
        {audience === "ibu"
          ? "Grafik di aplikasi ini memakai umur sejak lahir, padahal bayi prematur dinilai dengan usia koreksi sampai umur 2 tahun. Tanyakan pertumbuhannya ke dokter spesialis anak (Sp.A)."
          : "Grafik dan z-score di sini memakai usia kronologis (kurva WHO standar), belum usia koreksi yang dipakai sampai usia 2 tahun. Konfirmasi status pertumbuhan ke dokter spesialis anak (Sp.A); kurva khusus ada di Buku KIA Bayi Kecil Kemenkes."}
      </p>
    </div>
  );
}
