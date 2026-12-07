import { BookOpen, ChartLine, NotebookPen, TriangleAlert, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { APP_NAME } from "@/config/app";

const FEATURES = [
  { Icon: BookOpen, title: "Belajar 3 menit", body: "Materi gizi singkat + kuis, sesuai usia anak atau trimester." },
  { Icon: UtensilsCrossed, title: "Resep MP-ASI lokal", body: "30 resep dari buku Kemenkes, bisa dicari dari bahan di rumah." },
  { Icon: NotebookPen, title: "Catat makan", body: "Skor keragaman 8 kelompok pangan dan saran makan berikutnya." },
  { Icon: ChartLine, title: "Pantau tumbuh", body: "Kader menghitung z-score WHO; ibu melihat hasilnya." },
  { Icon: TriangleAlert, title: "Peringatan dini", body: "Anak yang perlu perhatian langsung terlihat oleh kader dan bidan." },
] as const;

/** Sorotan fitur di halaman masuk/daftar. Statis, tanpa JavaScript klien. */
export function FeatureHighlights() {
  return (
    <section aria-labelledby="fitur-judul" className="flex flex-col gap-4 rounded-lg bg-bg-subtle p-5 lg:p-8">
      <div className="flex items-center gap-3">
        <BrandMark size="lg" />
        <div>
          <h2 id="fitur-judul" className="type-heading">
            {APP_NAME}
          </h2>
          <p className="type-small text-text-secondary">Gizi seimbang untuk ibu dan anak, dari dapur sampai Posyandu.</p>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {FEATURES.map(({ Icon, title, body }, i) => (
          <li
            key={title}
            style={{ animationDelay: `${i * 60}ms` }}
            className="flex items-start gap-3 rounded-md bg-bg-surface p-3 animate-rise-in"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-sm bg-bg-subtle text-action-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="type-body-strong">{title}</span>
              <span className="type-small text-text-secondary">{body}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link href="/isi-piringku" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
        Coba Isi Piringku tanpa masuk →
      </Link>
      <p className="type-caption text-text-secondary">
        Untuk evaluasi aplikasi, SapaTumbuh mencatat halaman yang dibuka dan lama waktunya. Isi formulir dan data
        kesehatan tidak ikut dicatat.
      </p>
    </section>
  );
}
