"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import {
  PLATE_AGES,
  PLATE_PARTS,
  type PlateAgeKey,
  type PlateExamples,
  type PlateLinks,
  type PlatePartKey,
} from "@/lib/isi-piringku-parts";
import { PiriPlate } from "@/components/piri/piri-plate";
import { CLASSIC_ROUND, FOODS } from "@/lib/domain/piri";

/** Titik legenda per bagian (token ilustrasi D-032). */
const DOT: Record<PlatePartKey, string> = {
  pokok: "bg-plate-grain",
  sayur: "bg-plate-leaf",
  lauk: "bg-plate-fish",
  buah: "bg-plate-banana",
};

/** Semua contoh makanan di piring (gambar yang sama dengan game Main Bareng Piri). */
const PLATE_FOODS = Object.fromEntries(
  PLATE_PARTS.map((p) => [p.key, FOODS.filter((f) => f.part === p.key && CLASSIC_ROUND.includes(f.key)).map((f) => f.key)]),
) as Record<PlatePartKey, string[]>;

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
        <PiriPlate
          decorative
          foods={PLATE_FOODS}
          selected={selected}
          hover={hover}
          dimOthers
          onPartClick={toggle}
          onPartEnter={setHover}
          onPartLeave={() => setHover(null)}
          className="w-72 shrink-0 @2xl:w-80"
        />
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
                <span aria-hidden className={`size-3 shrink-0 rounded-full ${DOT[p.key]}`} />
                <span className="flex-1">{p.label}</span>
                <span className="type-label">{p.fraction}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex min-h-32 flex-col gap-2 rounded-md bg-bg-warm p-3 lg:p-4">
            {part ? (
              <>
                <p className="flex items-center gap-2 type-body-strong">
                  <span aria-hidden className={`size-3 rounded-full ${DOT[part.key]}`} />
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
