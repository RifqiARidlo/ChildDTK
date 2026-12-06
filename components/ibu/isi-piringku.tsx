import Link from "next/link";
import { Card } from "@/components/ui/card";

const PARTS = [
  { label: "Makanan pokok · 1/3", share: 1 / 3, fill: "fill-accent-highlight", dot: "bg-accent-highlight" },
  { label: "Sayur · 1/3", share: 1 / 3, fill: "fill-text-brand", dot: "bg-text-brand" },
  { label: "Lauk pauk · 1/6", share: 1 / 6, fill: "fill-accent-warm", dot: "bg-accent-warm" },
  { label: "Buah · 1/6", share: 1 / 6, fill: "fill-bg-warm", dot: "bg-bg-warm" },
] as const;

function slice(from: number, to: number): string {
  const point = (t: number) =>
    `${(50 + 48 * Math.sin(2 * Math.PI * t)).toFixed(2)} ${(50 - 48 * Math.cos(2 * Math.PI * t)).toFixed(2)}`;
  return `M50 50 L${point(from)} A48 48 0 0 1 ${point(to)} Z`;
}

/** DECISION O-05: hanya untuk anak ≥ 24 bulan dan ibu hamil. Proporsi versi dewasa, lihat O-21. */
export function IsiPiringku() {
  const starts = PARTS.map((_, i) => PARTS.slice(0, i).reduce((sum, p) => sum + p.share, 0));
  return (
    <Card className="flex flex-col gap-3 p-4 lg:p-5">
      <h2 className="type-title">Isi Piringku</h2>
      <div className="flex items-center gap-4 lg:gap-6">
        <svg viewBox="0 0 100 100" aria-hidden className="size-28 shrink-0 lg:size-40">
          {PARTS.map((p, i) => (
            <path
              key={p.label}
              d={slice(starts[i]!, starts[i]! + p.share)}
              strokeWidth={3}
              className={`stroke-bg-surface ${p.fill}`}
            />
          ))}
        </svg>
        <ul className="flex flex-col">
          {PARTS.map((p) => (
            <li key={p.label} className="inline-flex min-h-9 items-center gap-2 type-body">
              <span aria-hidden className={`size-3 rounded-full ${p.dot}`} />
              {p.label}
            </li>
          ))}
        </ul>
      </div>
      <p className="type-caption text-text-secondary">Sumber: Permenkes No. 41/2014 hlm. 84 · Kemenkes, Isi Piringku</p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/ibu/belajar/isi-piringku"
          className="inline-flex min-h-12 items-center type-body-strong text-action-primary"
        >
          Pelajari Materi 2
        </Link>
      </div>
    </Card>
  );
}
