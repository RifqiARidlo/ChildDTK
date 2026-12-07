"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { PLATE_PARTS, type PlateExamples, type PlateLinks, type PlatePartKey } from "@/lib/isi-piringku-parts";

const STYLE: Record<PlatePartKey, { fill: string; dot: string; text: string }> = {
  pokok: { fill: "fill-accent-highlight", dot: "bg-accent-highlight", text: "fill-text-primary" },
  sayur: { fill: "fill-action-primary", dot: "bg-action-primary", text: "fill-text-on-primary" },
  lauk: { fill: "fill-accent-warm", dot: "bg-accent-warm", text: "fill-text-primary" },
  buah: { fill: "fill-border-strong", dot: "bg-border-strong", text: "fill-text-on-primary" },
};

const R = 40;
const point = (t: number, r: number) => ({
  x: 50 + r * Math.sin(2 * Math.PI * t),
  y: 50 - r * Math.cos(2 * Math.PI * t),
});
function slice(from: number, to: number): string {
  const a = point(from, R);
  const b = point(to, R);
  const large = to - from > 0.5 ? 1 : 0;
  return `M50 50 L${a.x.toFixed(2)} ${a.y.toFixed(2)} A${R} ${R} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
}

const starts = PLATE_PARTS.map((_, i) => PLATE_PARTS.slice(0, i).reduce((sum, p) => sum + p.share, 0));

/**
 * Piring interaktif. DECISION O-05: hanya untuk anak ≥ 24 bulan dan ibu hamil; proporsi versi dewasa (O-21).
 * Ketuk bagian piring atau tombol legenda: bagian itu terangkat dan panel menampilkan porsi, contoh, materi, resep.
 * Tanpa `links` (halaman publik) panel hanya berisi porsi dan contoh.
 */
export function IsiPiringku({
  links,
  examples,
  title = "Isi Piringku",
  bare = false,
}: {
  links?: PlateLinks;
  examples?: PlateExamples;
  title?: string;
  /** Tanpa kartu pembungkus (dipakai di beranda publik). */
  bare?: boolean;
}) {
  const [selected, setSelected] = useState<PlatePartKey | null>(null);
  const [hover, setHover] = useState<PlatePartKey | null>(null);
  const part = PLATE_PARTS.find((p) => p.key === selected);
  const detail = selected && links ? links[selected] : null;
  const toggle = (key: PlatePartKey) => setSelected(selected === key ? null : key);

  const body = (
    <div className="flex flex-col gap-4">
      {title && <h2 className="type-title">{title}</h2>}
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start lg:gap-6">
        <svg viewBox="0 0 100 100" aria-hidden className="size-56 shrink-0 select-none lg:size-64">
          <circle cx="50" cy="50" r="49" className="fill-bg-surface stroke-border-default" strokeWidth="1" />
          <circle cx="50" cy="50" r="44" className="fill-bg-page" />
          {PLATE_PARTS.map((p, i) => {
            const mid = starts[i]! + p.share / 2;
            const lift = selected === p.key ? 4 : hover === p.key ? 2 : 0;
            const shift = point(mid, lift);
            const label = point(mid, R * 0.62);
            const dim = selected !== null && selected !== p.key;
            return (
              <g
                key={p.key}
                onClick={() => toggle(p.key)}
                onPointerEnter={() => setHover(p.key)}
                onPointerLeave={() => setHover(null)}
                style={{ transform: `translate(${(shift.x - 50).toFixed(2)}px, ${(shift.y - 50).toFixed(2)}px)` }}
                className={`cursor-pointer transition-[transform,opacity] duration-300 motion-reduce:transition-none ${dim ? "opacity-40" : "opacity-100"}`}
              >
                <path d={slice(starts[i]!, starts[i]! + p.share)} className={`${STYLE[p.key].fill} stroke-bg-surface`} strokeWidth="1.5" />
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={6}
                  className={`${STYLE[p.key].text} font-bold`}
                >
                  {p.fraction}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex w-full flex-col gap-3">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Bagian piring">
            {PLATE_PARTS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={selected === p.key}
                onClick={() => toggle(p.key)}
                onPointerEnter={() => setHover(p.key)}
                onPointerLeave={() => setHover(null)}
                className={`flex min-h-12 items-center gap-2 rounded-md border px-3 text-left transition-colors ${selected === p.key ? "border-border-brand bg-bg-subtle type-body-strong text-action-primary" : "border-border-default bg-bg-surface type-body hover:bg-bg-page"}`}
              >
                <span aria-hidden className={`size-3 shrink-0 rounded-full ${STYLE[p.key].dot}`} />
                <span className="flex-1">{p.label}</span>
                <span className="type-label">{p.fraction}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex min-h-32 flex-col gap-2 rounded-md bg-bg-subtle p-3 lg:p-4">
            {part ? (
              <>
                <p className="flex items-center gap-2 type-body-strong">
                  <span aria-hidden className={`size-3 rounded-full ${STYLE[part.key].dot}`} />
                  {part.label} · {part.fraction} piring
                </p>
                <p className="type-small">{part.note}</p>
                {examples && examples[part.key].length > 0 && (
                  <p className="flex flex-wrap gap-1.5">
                    <span className="sr-only">Contoh: </span>
                    {examples[part.key].map((name) => (
                      <span key={name} className="rounded-full bg-bg-surface px-3 py-1 type-small">
                        {name}
                      </span>
                    ))}
                  </p>
                )}
                {detail?.lesson && (
                  <Link href={detail.lesson.href} className="inline-flex min-h-11 items-center type-body-strong text-action-primary">
                    Materi: {detail.lesson.title} →
                  </Link>
                )}
                {detail?.recipes.map((r) => (
                  <Link key={r.href} href={r.href} className="inline-flex min-h-11 items-center type-body text-action-primary">
                    Resep: {r.title} →
                  </Link>
                ))}
              </>
            ) : (
              <>
                <p className="type-body-strong">Setengah piring sayur dan buah, setengahnya lagi makanan pokok dan lauk pauk.</p>
                <p className="type-small text-text-secondary">
                  Ketuk bagian piring untuk melihat porsi dan contohnya{links ? ", beserta materi dan resep" : ""}.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="type-caption text-text-secondary">Sumber: Permenkes No. 41/2014 hlm. 84 · Kemenkes, Isi Piringku</p>
      {links && (
        <Link href="/ibu/belajar/isi-piringku" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
          Pelajari Materi 2
        </Link>
      )}
    </div>
  );
  return bare ? body : <Card className="p-4 lg:p-5">{body}</Card>;
}
