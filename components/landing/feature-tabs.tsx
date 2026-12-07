"use client";

import {
  Bell,
  BookOpen,
  ChartLine,
  ClipboardList,
  FileSpreadsheet,
  Link2,
  NotebookPen,
  Ruler,
  TriangleAlert,
  UtensilsCrossed,
} from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";

const TABS = [
  {
    key: "ibu",
    label: "Untuk ibu",
    items: [
      { Icon: BookOpen, title: "Belajar 3 menit", body: "Materi gizi singkat bergambar + kuis 3 soal, sesuai usia anak atau trimester." },
      { Icon: UtensilsCrossed, title: "Resep MP-ASI lokal", body: "Cari resep dari bahan yang ada di rumah. Lauk hewani didahulukan." },
      { Icon: NotebookPen, title: "Catat makan", body: "Ketuk makanan si kecil, lihat skor keragaman 8 kelompok pangan dan saran berikutnya." },
      { Icon: ChartLine, title: "Pantau tumbuh", body: "Hasil timbang dan ukur dari Posyandu tampil dengan grafik dan bahasa sehari-hari." },
      { Icon: Bell, title: "Pengingat ibu hamil", body: "Usia kehamilan, tablet tambah darah, dan jadwal periksa kehamilan." },
    ],
  },
  {
    key: "petugas",
    label: "Untuk kader & bidan",
    items: [
      { Icon: Ruler, title: "Ukur dan hitung z-score", body: "BB dan PB/TB langsung jadi z-score WHO 2006 dan kategori Permenkes 2/2020." },
      { Icon: TriangleAlert, title: "Peringatan dini", body: "Anak yang perlu perhatian diurutkan dari Bahaya, Risiko, lalu Waspada, lengkap dengan saran." },
      { Icon: Link2, title: "Terhubung ke ibu", body: "Tautkan anak ke akun ibu supaya hasil ukur sampai ke rumah." },
      { Icon: ClipboardList, title: "ANC dan risiko prenatal", body: "Khusus bidan: faktor risiko tampil dengan nilai, ambang, dan sumbernya." },
      { Icon: FileSpreadsheet, title: "Laporan bulanan", body: "Rekap status gizi per bulan dengan grafik, unduh CSV untuk Excel." },
    ],
  },
] as const;

/** Warna kotak ikon bergantian (hiasan): hijau, oat, terakota, mint. */
const TILE = [
  "bg-bg-subtle text-action-primary",
  "bg-bg-warm text-accent-warm",
  "bg-plate-lauk text-plate-fish",
  "bg-plate-buah text-plate-orange",
];

/** Tab fitur (pola ARIA tabs: panah kiri/kanan berpindah tab). */
export function FeatureTabs() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setActive(next);
    refs.current[next]?.focus();
  };
  const tab = TABS[active]!;
  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Fitur per pengguna" className="inline-flex self-start rounded-full bg-bg-subtle p-1" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={i === active}
            aria-controls={`panel-${t.key}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`min-h-11 rounded-full px-5 type-label transition-colors ${i === active ? "bg-action-primary text-text-on-primary" : "text-action-primary hover:bg-bg-surface"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab.key}`} aria-labelledby={`tab-${tab.key}`} key={tab.key} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tab.items.map(({ Icon, title, body }, i) => (
          <div
            key={title}
            style={{ animationDelay: `${i * 50}ms` }}
            className="flex flex-col gap-2 rounded-lg border border-border-default bg-bg-surface p-5 shadow-card transition hover:-translate-y-1 hover:border-border-brand hover:shadow-lift animate-rise-in motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span className={`inline-flex size-11 items-center justify-center rounded-md ${TILE[i % TILE.length]}`}>
              <Icon aria-hidden className="size-6" />
            </span>
            <h3 className="type-title">{title}</h3>
            <p className="type-small text-text-secondary">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
