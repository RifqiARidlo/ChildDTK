import { formatDate } from "@/lib/date";
import { formatNumber, formatZ } from "@/lib/domain/format";
import { getTable, type Sex } from "@/lib/domain/who-tables";
import { adjustLengthHeight, sdValue, STANDING_FROM_DAY, type Position } from "@/lib/domain/zscore";

const DAYS_PER_MONTH = 30.4375;
const VIEW = { width: 560, height: 320, left: 36, right: 528, top: 12, bottom: 284 };

const CURVES = [
  { k: 3, label: "+3", tone: "bahaya", dashed: true },
  { k: 2, label: "+2", tone: "risiko", dashed: true },
  { k: 0, label: "0", tone: "normal", dashed: false },
  { k: -2, label: "−2", tone: "risiko", dashed: true },
  { k: -3, label: "−3", tone: "bahaya", dashed: true },
] as const;

const STROKE = {
  bahaya: "stroke-status-bahaya-fg",
  risiko: "stroke-status-risiko-fg",
  normal: "stroke-status-normal-fg",
} as const;
const FILL = {
  bahaya: "fill-status-bahaya-fg",
  risiko: "fill-status-risiko-fg",
  normal: "fill-status-normal-fg",
} as const;

export type GrowthPoint = {
  measuredOn: string;
  ageDays: number;
  lengthHeightCm: number;
  position: Position;
  z: number | null;
};

/** Grafik PB/U–TB/U. Kurva digambar dari tabel LMS WHO yang sama dengan engine z-score. */
export function GrowthChart({ sex, points, ageDays }: { sex: Sex; points: GrowthPoint[]; ageDays: number }) {
  const maxMonths = ageDays < STANDING_FROM_DAY ? 24 : 60;
  // Grafik 0–24 bulan berhenti di hari 730 supaya tetap memakai standar panjang badan.
  const maxDay = maxMonths === 24 ? STANDING_FROM_DAY - 1 : Math.round(maxMonths * DAYS_PER_MONTH);
  const table = getTable("lhfa", sex);
  const days = Array.from({ length: maxMonths + 1 }, (_, m) => Math.min(Math.round(m * DAYS_PER_MONTH), maxDay));
  const yMin = 40;
  const yMax = maxMonths === 24 ? 100 : 130;
  const x = (day: number) => VIEW.left + (day / maxDay) * (VIEW.right - VIEW.left);
  const y = (cm: number) => VIEW.bottom - ((cm - yMin) / (yMax - yMin)) * (VIEW.bottom - VIEW.top);
  const ticks = Array.from({ length: (yMax - yMin) / 10 + 1 }, (_, i) => yMin + i * 10);
  const monthTicks = Array.from({ length: 5 }, (_, i) => (maxMonths / 4) * i);
  const dots = points
    .filter((p) => p.ageDays <= maxDay)
    .map((p) => ({ ...p, cm: adjustLengthHeight(p.lengthHeightCm, p.ageDays, p.position) }));
  const label = maxMonths === 24 ? "PB/U" : "PB/U–TB/U";

  return (
    <figure className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="img"
        aria-label={`Grafik ${label}, ${dots.length} kunjungan terhadap kurva WHO`}
        className="h-auto w-full"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={VIEW.left} x2={VIEW.right} y1={y(t)} y2={y(t)} className="stroke-border-default" />
            <text x={VIEW.left - 8} y={y(t) + 4} textAnchor="end" className="fill-text-secondary type-caption">
              {t}
            </text>
          </g>
        ))}
        {monthTicks.map((m) => (
          <text
            key={m}
            x={x(m * DAYS_PER_MONTH)}
            y={VIEW.height - 12}
            textAnchor="middle"
            className="fill-text-secondary type-caption"
          >
            {m} bln
          </text>
        ))}
        {CURVES.map((c) => {
          const coords = days.flatMap((d) => {
            const lms = table.rows[d];
            return lms ? [`${x(d).toFixed(1)},${y(sdValue(lms, c.k)).toFixed(1)}`] : [];
          });
          const end = table.rows[maxDay];
          return (
            <g key={c.k}>
              <polyline
                points={coords.join(" ")}
                fill="none"
                strokeWidth={c.dashed ? 1.5 : 2}
                strokeDasharray={c.dashed ? "5 4" : undefined}
                className={STROKE[c.tone]}
              />
              {end && (
                <text x={VIEW.right + 6} y={y(sdValue(end, c.k)) + 4} className={`type-caption ${FILL[c.tone]}`}>
                  {c.label}
                </text>
              )}
            </g>
          );
        })}
        {dots.length > 1 && (
          <polyline
            points={dots.map((p) => `${x(p.ageDays).toFixed(1)},${y(p.cm).toFixed(1)}`).join(" ")}
            fill="none"
            strokeWidth={2}
            className="stroke-action-primary"
          />
        )}
        {dots.map((p) => (
          <circle key={p.measuredOn} cx={x(p.ageDays)} cy={y(p.cm)} r={5} className="fill-action-primary stroke-bg-surface">
            <title>
              {`${formatDate(p.measuredOn)}: ${formatNumber(p.cm)} cm${p.z === null ? "" : `, ${formatZ(p.z)}`}`}
            </title>
          </circle>
        ))}
      </svg>
      <figcaption className="type-small text-text-secondary">
        Garis putus-putus: −3/−2/+2/+3 SD · garis hijau: median · titik: kunjungan anak. Sumber kurva: tabel LMS WHO 2006.
      </figcaption>
    </figure>
  );
}
