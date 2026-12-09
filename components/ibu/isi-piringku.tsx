"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import {
  PLATE_AGES,
  PLATE_PARTS,
  type PlateAgeKey,
  type PlateExamples,
  type PlateLinks,
  type PlatePartKey,
} from "@/lib/isi-piringku-parts";

/** Warna bagian piring (token ilustrasi D-032) + titik legenda. */
const STYLE: Record<PlatePartKey, { fill: string; dot: string }> = {
  pokok: { fill: "fill-plate-pokok", dot: "bg-plate-grain" },
  sayur: { fill: "fill-plate-sayur", dot: "bg-plate-leaf" },
  lauk: { fill: "fill-plate-lauk", dot: "bg-plate-fish" },
  buah: { fill: "fill-plate-buah", dot: "bg-plate-banana" },
};

const R = 41;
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

/* ---------- Gambar makanan (koordinat lokal, ±14 satuan) ---------- */

function Leaf({ x, y, rotate, dark = false }: { x: number; y: number; rotate: number; dark?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d="M0 0 C4 -5 11 -5 14 0 C11 5 4 5 0 0 Z" className={dark ? "fill-plate-leaf-dark" : "fill-plate-leaf"} />
      <path d="M1 0 L12 0" strokeWidth="0.6" className="stroke-plate-sayur" />
    </g>
  );
}

function Carrot({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="3.2" className="fill-plate-carrot" />
      <circle r="1.6" fill="none" strokeWidth="0.5" className="stroke-plate-buah" />
    </g>
  );
}

const FOOD: Record<PlatePartKey, ReactNode> = {
  pokok: (
    <g>
      <ellipse cx="0" cy="1" rx="14" ry="10" className="fill-plate-rice" />
      {[
        [-8, -2, 20],
        [-3, -5, -30],
        [3, -3, 50],
        [8, 0, -10],
        [-6, 4, 70],
        [0, 2, 10],
        [5, 5, -45],
        [-1, 7, 30],
        [10, 5, 80],
        [-10, 3, -60],
      ].map(([x, y, r]) => (
        <ellipse key={`${x},${y}`} cx={x} cy={y} rx="1.8" ry="0.8" transform={`rotate(${r} ${x} ${y})`} className="fill-plate-grain" />
      ))}
    </g>
  ),
  sayur: (
    <g>
      <Leaf x={-12} y={-4} rotate={-25} dark />
      <Leaf x={-12} y={2} rotate={10} />
      <Leaf x={-10} y={8} rotate={35} dark />
      <Carrot x={7} y={-6} />
      <Carrot x={10} y={1} />
      <Carrot x={6} y={7} />
    </g>
  ),
  lauk: (
    <g>
      <g transform="translate(-1 -5)">
        <path d="M6 0 L11 -4 L11 4 Z" className="fill-plate-fish" />
        <ellipse rx="7.5" ry="3.8" className="fill-plate-fish" />
        <circle cx="-4.5" cy="-0.8" r="0.8" className="fill-text-primary" />
      </g>
      <g transform="translate(-3 5)">
        <ellipse rx="4.6" ry="3.8" className="fill-plate-egg stroke-plate-grain" strokeWidth="0.4" />
        <circle cx="0.4" cy="0.2" r="1.9" className="fill-plate-yolk" />
      </g>
      <g transform="translate(5 4)">
        <rect x="-1" y="-2.5" width="7" height="5" rx="1" className="fill-plate-tempe" />
        <circle cx="1" cy="-0.8" r="0.45" className="fill-plate-rice" />
        <circle cx="3.5" cy="0.6" r="0.45" className="fill-plate-rice" />
        <circle cx="1.6" cy="1.4" r="0.45" className="fill-plate-rice" />
      </g>
    </g>
  ),
  buah: (
    <g>
      <path d="M-9 -2 C-6 6 4 7 9 1 C4 4 -4 3 -7 -3 Z" className="fill-plate-banana" />
      <g transform="translate(2 -7)">
        {[
          [0, 0],
          [3.2, 0],
          [-3.2, 0],
          [1.6, 2.8],
          [-1.6, 2.8],
          [0, 5.6],
        ].map(([x, y]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r="1.7" className="fill-plate-grape" />
        ))}
        <path d="M0 -1.5 C0 -3.5 1.5 -4.5 3 -4.8" fill="none" strokeWidth="0.6" className="stroke-plate-leaf" />
      </g>
    </g>
  ),
};

/** Skala gambar makanan per bagian (bagian 1/6 lebih sempit). */
const FOOD_SCALE: Record<PlatePartKey, number> = { pokok: 1.3, sayur: 1.2, lauk: 1.05, buah: 1.1 };

/**
 * Piring Isi Piringku bergambar. DECISION O-05: di aplikasi ibu tampil untuk anak ≥ 24 bulan dan ibu hamil;
 * proporsi versi dewasa (O-21). Ketuk bagian piring/legenda untuk melihat porsi, contoh bahan, materi, dan resep.
 * Dengan `linksByAge`, ibu bisa memilih usia rekomendasi resep (default dari `defaultAge`).
 */
export function IsiPiringku({
  links,
  linksByAge,
  defaultAge = "24+",
  ageHint,
  childNote,
  examples,
  title = "Isi Piringku",
  bare = false,
  lessonLink = { href: "/ibu/belajar/isi-piringku", label: "Pelajari materi Isi Piringku" },
}: {
  links?: PlateLinks;
  linksByAge?: Record<PlateAgeKey, PlateLinks>;
  defaultAge?: PlateAgeKey;
  /** Mis. "Disarankan untuk Aisyah (26 bulan)". */
  ageHint?: string;
  /** Kartu "Untuk si kecil" dari Materi 2, tampil bila usia < 2 tahun dipilih. */
  childNote?: { body: string; source: string };
  examples?: PlateExamples;
  title?: string;
  /** Tanpa kartu pembungkus (dipakai di beranda publik). */
  bare?: boolean;
  /** Tautan materi di bawah piring (ibu hamil: Isi Piringku ibu hamil). */
  lessonLink?: { href: string; label: string };
}) {
  const uid = useId();
  const [selected, setSelected] = useState<PlatePartKey | null>(null);
  const [hover, setHover] = useState<PlatePartKey | null>(null);
  const [age, setAge] = useState<PlateAgeKey>(defaultAge);
  const activeLinks = linksByAge ? linksByAge[age] : links;
  const part = PLATE_PARTS.find((p) => p.key === selected);
  const detail = selected && activeLinks ? activeLinks[selected] : null;
  const toggle = (key: PlatePartKey) => setSelected(selected === key ? null : key);
  const ageLabel = PLATE_AGES.find((a) => a.key === age)?.label;

  const body = (
    <div className="@container flex flex-col gap-4">
      {title && <h2 className="type-title">{title}</h2>}
      {linksByAge && (
        <div className="flex flex-col gap-2">
          <p className="type-small text-text-secondary">
            Rekomendasi resep untuk usia{ageHint ? ` · ${ageHint}` : ""}
          </p>
          <div role="radiogroup" aria-label="Usia anak untuk rekomendasi" className="flex flex-wrap gap-2">
            {PLATE_AGES.map((a) => (
              <button
                key={a.key}
                type="button"
                role="radio"
                aria-checked={age === a.key}
                onClick={() => setAge(a.key)}
                className={`min-h-11 rounded-full border px-4 type-label transition-colors ${age === a.key ? "border-action-primary bg-action-primary text-text-on-primary" : "border-border-default bg-bg-surface text-text-primary hover:border-border-brand"}`}
              >
                {a.label}
                {a.key === defaultAge && <span className="sr-only"> (disarankan)</span>}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col items-center gap-4 @2xl:flex-row @2xl:items-start @2xl:gap-6">
        <svg viewBox="0 0 100 100" aria-hidden className="size-64 shrink-0 select-none drop-shadow-sm @2xl:size-72">
          <defs>
            {PLATE_PARTS.map((p, i) => (
              <clipPath key={p.key} id={`${uid}-${p.key}`}>
                <path d={slice(starts[i]!, starts[i]! + p.share)} />
              </clipPath>
            ))}
          </defs>
          <circle cx="50" cy="50" r="49" className="fill-plate-rim stroke-border-default" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="44.5" fill="none" className="stroke-border-default" strokeWidth="0.5" />
          {PLATE_PARTS.map((p, i) => {
            const mid = starts[i]! + p.share / 2;
            const lift = selected === p.key ? 3.5 : hover === p.key ? 1.8 : 0;
            const shift = point(mid, lift);
            const food = point(mid, p.share > 0.2 ? R * 0.55 : R * 0.6);
            const dim = selected !== null && selected !== p.key;
            return (
              <g
                key={p.key}
                onClick={() => toggle(p.key)}
                onPointerEnter={() => setHover(p.key)}
                onPointerLeave={() => setHover(null)}
                style={{ transform: `translate(${(shift.x - 50).toFixed(2)}px, ${(shift.y - 50).toFixed(2)}px)` }}
                className={`cursor-pointer transition-[transform,opacity] duration-300 motion-reduce:transition-none ${dim ? "opacity-60" : "opacity-100"}`}
              >
                <path
                  d={slice(starts[i]!, starts[i]! + p.share)}
                  strokeWidth={selected === p.key ? 1.4 : 1.2}
                  className={`${STYLE[p.key].fill} ${selected === p.key ? "stroke-action-primary" : "stroke-plate-rim"}`}
                />
                <g clipPath={`url(#${uid}-${p.key})`}>
                  <g transform={`translate(${food.x.toFixed(2)} ${food.y.toFixed(2)}) scale(${FOOD_SCALE[p.key]})`}>
                    {FOOD[p.key]}
                  </g>
                </g>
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
                className={`flex min-h-12 items-center gap-2 rounded-md border px-3 text-left transition-colors ${selected === p.key ? "border-border-brand bg-bg-subtle type-body-strong text-action-primary" : "border-border-default bg-bg-surface type-body hover:bg-bg-warm"}`}
              >
                <span aria-hidden className={`size-3 shrink-0 rounded-full ${STYLE[p.key].dot}`} />
                <span className="flex-1">{p.label}</span>
                <span className="type-label">{p.fraction}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex min-h-32 flex-col gap-2 rounded-md bg-bg-warm p-3 lg:p-4">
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
                {detail && detail.recipes.length > 0 && linksByAge && (
                  <p className="type-caption text-text-secondary">Resep untuk usia {ageLabel}:</p>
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
                  Ketuk bagian piring untuk melihat porsi dan contohnya{activeLinks ? ", beserta materi dan resep" : ""}.
                </p>
              </>
            )}
          </div>
          {linksByAge && age !== "24+" && childNote && (
            <p className="rounded-md border border-border-default p-3 type-small">
              <span className="type-body-strong">Untuk si kecil: </span>
              {childNote.body} <span className="text-text-secondary">({childNote.source})</span>
            </p>
          )}
        </div>
      </div>
      <p className="type-caption text-text-secondary">Sumber: Permenkes No. 41/2014 hlm. 84 · Kemenkes, Isi Piringku</p>
      {activeLinks && (
        <Link href={lessonLink.href} className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
          {lessonLink.label}
        </Link>
      )}
    </div>
  );
  return bare ? body : <Card className="p-4 lg:p-5">{body}</Card>;
}
