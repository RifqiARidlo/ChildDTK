"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { PLATE_PARTS, type PlateLinks, type PlatePartKey } from "@/lib/isi-piringku-parts";

const STYLE: Record<PlatePartKey, { fill: string; dot: string }> = {
  pokok: { fill: "fill-accent-highlight", dot: "bg-accent-highlight" },
  sayur: { fill: "fill-action-primary", dot: "bg-action-primary" },
  lauk: { fill: "fill-accent-warm", dot: "bg-accent-warm" },
  buah: { fill: "fill-border-strong", dot: "bg-border-strong" },
};

function slice(from: number, to: number): string {
  const point = (t: number) =>
    `${(50 + 48 * Math.sin(2 * Math.PI * t)).toFixed(2)} ${(50 - 48 * Math.cos(2 * Math.PI * t)).toFixed(2)}`;
  return `M50 50 L${point(from)} A48 48 0 0 1 ${point(to)} Z`;
}

const starts = PLATE_PARTS.map((_, i) => PLATE_PARTS.slice(0, i).reduce((sum, p) => sum + p.share, 0));

/**
 * DECISION O-05: hanya untuk anak ≥ 24 bulan dan ibu hamil. Proporsi versi dewasa, lihat O-21.
 * Ketuk bagian piring untuk membuka materi dan resep terkait. Tanpa `links` (halaman publik) hanya legenda.
 */
export function IsiPiringku({ links, title = "Isi Piringku" }: { links?: PlateLinks; title?: string }) {
  const [selected, setSelected] = useState<PlatePartKey | null>(null);
  const part = PLATE_PARTS.find((p) => p.key === selected);
  const detail = selected && links ? links[selected] : null;
  return (
    <Card className="flex flex-col gap-3 p-4 lg:p-5">
      <h2 className="type-title">{title}</h2>
      <div className="flex items-center gap-4 lg:gap-6">
        <svg viewBox="0 0 100 100" aria-hidden className="size-28 shrink-0 lg:size-40">
          {PLATE_PARTS.map((p, i) => (
            <path
              key={p.key}
              d={slice(starts[i]!, starts[i]! + p.share)}
              strokeWidth={selected === p.key ? 4 : 3}
              className={`${selected === p.key ? "stroke-text-primary" : "stroke-bg-surface"} ${STYLE[p.key].fill} ${links ? "cursor-pointer" : ""}`}
              onClick={links ? () => setSelected(p.key) : undefined}
            />
          ))}
        </svg>
        <ul className="flex flex-col">
          {PLATE_PARTS.map((p) => {
            const label = (
              <>
                <span aria-hidden className={`size-3 rounded-full ${STYLE[p.key].dot}`} />
                {p.label} · {p.fraction}
              </>
            );
            return (
              <li key={p.key}>
                {links ? (
                  <button
                    type="button"
                    aria-pressed={selected === p.key}
                    onClick={() => setSelected(selected === p.key ? null : p.key)}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-sm px-1 type-body ${selected === p.key ? "type-body-strong text-action-primary" : ""}`}
                  >
                    {label}
                  </button>
                ) : (
                  <span className="inline-flex min-h-9 items-center gap-2 type-body">{label}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {links && !part && <p className="type-small text-text-secondary">Ketuk bagian piring untuk melihat materi dan resep.</p>}
      {part && detail && (
        <div aria-live="polite" className="flex flex-col gap-2 rounded-md bg-bg-subtle p-3">
          <p className="type-body-strong">
            {part.label} · {part.fraction} piring
          </p>
          {detail.lesson && (
            <Link href={detail.lesson.href} className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
              Materi: {detail.lesson.title}
            </Link>
          )}
          {detail.recipes.length > 0 && (
            <ul className="flex flex-col">
              {detail.recipes.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="inline-flex min-h-12 items-center type-body text-action-primary">
                    Resep: {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="type-caption text-text-secondary">Sumber: Permenkes No. 41/2014 hlm. 84 · Kemenkes, Isi Piringku</p>
      {links && (
        <Link
          href="/ibu/belajar/isi-piringku"
          className="inline-flex min-h-12 items-center type-body-strong text-action-primary"
        >
          Pelajari Materi 2
        </Link>
      )}
    </Card>
  );
}
