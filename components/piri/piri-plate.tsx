"use client";

import { useId, type Ref } from "react";
import { PLATE_PARTS, type PlatePartKey } from "@/lib/isi-piringku-parts";
import { PLATE_STARTS, plateSlice, platePoint } from "@/lib/plate-geometry";

/**
 * Piring gaya Piri: bagian Isi Piringku dengan gambar makanan dari prototipe Mia (public/piri) dan label
 * melengkung di luar piring. Dipakai game Main Bareng Piri dan ilustrasi Isi Piringku di aplikasi (D-037).
 * Koordinat: piring berpusat di (50, 50) dengan ruang `PLATE_PAD` di sekelilingnya untuk label.
 */

export const PLATE_R = 44;
export const PLATE_PAD = 10;
export const PLATE_VIEW = 100 + PLATE_PAD * 2;
const LABEL_R = 54;

const PART_FILL: Record<PlatePartKey, string> = {
  pokok: "fill-plate-pokok",
  sayur: "fill-plate-sayur",
  lauk: "fill-plate-lauk",
  buah: "fill-plate-buah",
};

/** Busur label di luar piring; bagian bawah ditulis berlawanan arah supaya hurufnya tidak terbalik. */
function labelArc(from: number, to: number): string {
  const mid = (from + to) / 2;
  const flip = mid > 0.25 && mid < 0.75;
  const pad = 0.01;
  const a = platePoint(flip ? to - pad : from + pad, LABEL_R);
  const b = platePoint(flip ? from + pad : to - pad, LABEL_R);
  const large = to - from - 2 * pad > 0.5 ? 1 : 0;
  return `M${a.x.toFixed(2)} ${a.y.toFixed(2)} A${LABEL_R} ${LABEL_R} 0 ${large} ${flip ? 0 : 1} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

/** Titik bagian piring dari posisi pointer pada elemen SVG piring ini. */
export function plateCoords(rect: DOMRect, clientX: number, clientY: number) {
  return {
    dx: ((clientX - rect.left) / rect.width) * PLATE_VIEW - PLATE_PAD - 50,
    dy: ((clientY - rect.top) / rect.height) * PLATE_VIEW - PLATE_PAD - 50,
  };
}

export function PiriPlate({
  foods,
  selected = null,
  hover = null,
  dimOthers = false,
  onPartClick,
  onPartEnter,
  onPartLeave,
  svgRef,
  label = "Piring Isi Piringku: makanan pokok sepertiga, sayur sepertiga, lauk pauk seperenam, buah seperenam",
  decorative = false,
  className = "",
}: {
  /** Nama gambar makanan per bagian (file di public/piri). */
  foods: Record<PlatePartKey, readonly string[]>;
  /** Bagian yang dipilih: terangkat dan bergaris; bagian lain memudar bila `dimOthers`. */
  selected?: PlatePartKey | null;
  hover?: PlatePartKey | null;
  dimOthers?: boolean;
  onPartClick?: (part: PlatePartKey) => void;
  onPartEnter?: (part: PlatePartKey) => void;
  onPartLeave?: () => void;
  svgRef?: Ref<SVGSVGElement>;
  label?: string;
  /** Hiasan saja (ada tombol legenda di sebelahnya). */
  decorative?: boolean;
  className?: string;
}) {
  const uid = useId();
  return (
    <svg
      ref={svgRef}
      viewBox={`${-PLATE_PAD} ${-PLATE_PAD} ${PLATE_VIEW} ${PLATE_VIEW}`}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      className={`select-none drop-shadow-md ${className}`}
    >
      <defs>
        {PLATE_PARTS.map((p, i) => (
          <path key={p.key} id={`${uid}-label-${p.key}`} d={labelArc(PLATE_STARTS[i]!, PLATE_STARTS[i]! + p.share)} />
        ))}
      </defs>
      <circle cx="50" cy="50" r="49" className="fill-plate-rim stroke-border-default" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="46.5" fill="none" className="stroke-border-default" strokeWidth="0.4" />
      {PLATE_PARTS.map((p, i) => {
        const start = PLATE_STARTS[i]!;
        const mid = start + p.share / 2;
        const narrow = p.share < 0.2;
        const lift = selected === p.key ? 3 : hover === p.key ? 1.5 : 0;
        const shift = platePoint(mid, lift);
        const dim = dimOthers && selected !== null && selected !== p.key;
        const items = foods[p.key];
        return (
          <g
            key={p.key}
            onClick={onPartClick ? () => onPartClick(p.key) : undefined}
            onPointerEnter={onPartEnter ? () => onPartEnter(p.key) : undefined}
            onPointerLeave={onPartLeave}
            style={{ transform: `translate(${(shift.x - 50).toFixed(2)}px, ${(shift.y - 50).toFixed(2)}px)` }}
            className={`transition-[transform,opacity] duration-300 motion-reduce:transition-none ${onPartClick ? "cursor-pointer" : ""} ${dim ? "opacity-50" : "opacity-100"}`}
          >
            <path
              d={plateSlice(start, start + p.share, PLATE_R)}
              data-part={p.key}
              strokeWidth={selected === p.key ? 1.4 : 1.5}
              className={`${PART_FILL[p.key]} ${selected === p.key ? "stroke-action-primary" : "stroke-plate-rim"}`}
            />
            {items.map((name, j) => {
              const t = start + p.share * ((j + 1) / (items.length + 1));
              // Bagian 1/6 sempit: mulai 2 makanan, berselang-seling dekat tepi dan dekat pusat supaya tidak bertumpuk.
              const radius = narrow && items.length > 1 ? (j % 2 ? 0.38 : 0.72) : 0.62;
              const size = narrow ? 14 : 16;
              const at = platePoint(t, PLATE_R * radius);
              return (
                <image
                  key={name}
                  href={`/piri/${name}.webp`}
                  x={at.x - size / 2}
                  y={at.y - size / 2}
                  width={size}
                  height={size}
                  className="pointer-events-none animate-pop"
                />
              );
            })}
          </g>
        );
      })}
      {PLATE_PARTS.map((p) => (
        <text
          key={p.key}
          fontSize={5}
          dominantBaseline="central"
          className={`pointer-events-none font-bold ${selected === p.key ? "fill-action-primary" : "fill-text-primary"}`}
        >
          <textPath href={`#${uid}-label-${p.key}`} startOffset="50%" textAnchor="middle">
            {p.label} · {p.fraction}
          </textPath>
        </text>
      ))}
    </svg>
  );
}
