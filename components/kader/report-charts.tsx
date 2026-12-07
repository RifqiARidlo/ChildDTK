import type { StatusLevel } from "@/config/clinical-rules";
import { formatPercent } from "@/lib/domain/format";

const FILL: Record<StatusLevel, string> = {
  normal: "bg-status-normal-fg",
  waspada: "bg-status-waspada-fg",
  risiko: "bg-status-risiko-fg",
  bahaya: "bg-status-bahaya-fg",
  info: "bg-status-info-fg",
};

/** Bulan pendek gaya Indonesia, mis. "Des 26". */
export function shortMonth(month: string): string {
  return new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
}

/**
 * Bar 100% sebaran kategori satu indikator. Warna status selalu didampingi label + jumlah + persen di legenda
 * (CLAUDE.md aturan 6: tidak pernah warna saja).
 */
export function CategoryBar({
  title,
  measured,
  categories,
}: {
  title: string;
  measured: number;
  categories: readonly { label: string; status: StatusLevel; count: number }[];
}) {
  const shown = categories.filter((c) => c.count > 0);
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="type-title">{title}</span>
        <span className="type-small text-text-secondary">{measured} anak diukur</span>
      </figcaption>
      {measured === 0 ? (
        <p className="rounded-md bg-bg-page p-3 type-small text-text-secondary">Belum ada pengukuran di bulan ini.</p>
      ) : (
        <div aria-hidden className="flex h-5 gap-0.5 overflow-hidden rounded-sm">
          {shown.map((c) => (
            <span
              key={c.label}
              title={`${c.label}: ${c.count} anak (${formatPercent(c.count / measured)})`}
              style={{ width: `${(c.count / measured) * 100}%` }}
              className={`${FILL[c.status]} min-w-1 transition-opacity hover:opacity-80`}
            />
          ))}
        </div>
      )}
      <dl className="flex flex-col gap-1">
        {categories.map((c) => (
          <div key={c.label} className="flex items-center gap-2 type-small">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${FILL[c.status]}`} />
            <dt className="flex-1">{c.label}</dt>
            <dd className="whitespace-nowrap type-body-strong">
              {c.count}
              {measured > 0 && <span className="font-normal text-text-secondary"> · {formatPercent(c.count / measured)}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

const X_PAD = 6; // persen ruang kiri-kanan supaya titik ujung tidak terpotong

const xAt = (i: number, n: number) => (n <= 1 ? 50 : X_PAD + (i / (n - 1)) * (100 - 2 * X_PAD));

/** Batas atas sumbu: kelipatan 10 di atas nilai tertinggi (min 10). */
function niceMax(values: readonly (number | null)[]): number {
  const top = Math.max(0, ...values.filter((v): v is number => v !== null));
  return Math.max(10, Math.ceil(top / 10) * 10);
}

/** Grafik garis tren persentase satu indikator (satu seri, tanpa legenda). Celah bila bulan itu belum ada pengukuran. */
export function TrendLine({
  title,
  points,
}: {
  title: string;
  points: readonly { month: string; percent: number | null; detail: string }[];
}) {
  const max = niceMax(points.map((p) => p.percent));
  const yAt = (v: number) => 100 - (v / max) * 100;
  const segments: string[][] = [];
  let run: string[] = [];
  points.forEach((p, i) => {
    if (p.percent === null) {
      if (run.length) segments.push(run);
      run = [];
    } else run.push(`${xAt(i, points.length)},${yAt(p.percent)}`);
  });
  if (run.length) segments.push(run);
  const lastIndex = points.findLastIndex((p) => p.percent !== null);
  const last = points[lastIndex];

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-col gap-0.5">
        <span className="type-title">{title}</span>
        <span className="type-small text-text-secondary">
          {last?.percent != null
            ? `${shortMonth(last.month)}: ${formatPercent(last.percent / 100)} dari anak yang diukur`
            : "Belum ada pengukuran"}
        </span>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
        <div aria-hidden className="flex h-36 flex-col justify-between text-right type-caption text-text-secondary">
          <span className="-translate-y-1/2">{max}%</span>
          <span>{max / 2}%</span>
          <span className="translate-y-1/2">0%</span>
        </div>
        <div aria-hidden className="relative h-36">
          {[0, 50, 100].map((y) => (
            <span key={y} style={{ top: `${y}%` }} className="absolute inset-x-0 border-t border-border-default" />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {segments.map((seg) =>
              seg.length > 1 ? (
                <polyline
                  key={seg.join(" ")}
                  points={seg.join(" ")}
                  fill="none"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="stroke-action-primary"
                />
              ) : null,
            )}
          </svg>
          {points.map((p, i) =>
            p.percent === null ? null : (
              <span
                key={p.month}
                title={`${shortMonth(p.month)}: ${formatPercent(p.percent / 100)} · ${p.detail}`}
                style={{ left: `${xAt(i, points.length)}%`, top: `${yAt(p.percent)}%` }}
                className="group absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              >
                <span className="size-2.5 rounded-full bg-action-primary ring-2 ring-bg-surface transition-transform group-hover:scale-150" />
              </span>
            ),
          )}
          {last?.percent != null && (
            <span
              style={{ left: `${xAt(lastIndex, points.length)}%`, top: `${yAt(last.percent)}%` }}
              className="absolute -translate-x-1/2 -translate-y-[160%] rounded-sm bg-bg-surface px-1 type-label text-text-primary"
            >
              {formatPercent(last.percent / 100)}
            </span>
          )}
        </div>
        <span />
        <div aria-hidden className="relative mt-1 h-5">
          {points.map((p, i) => (
            <span
              key={p.month}
              style={{ left: `${xAt(i, points.length)}%` }}
              className="absolute -translate-x-1/2 whitespace-nowrap type-caption text-text-secondary"
            >
              {shortMonth(p.month)}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

/** Batang cakupan penimbangan: anak diukur / anak terdaftar per bulan. */
export function CoverageBars({ points }: { points: readonly { month: string; measured: number; total: number }[] }) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-col gap-0.5">
        <span className="type-title">Cakupan penimbangan</span>
        <span className="type-small text-text-secondary">Anak diukur dibanding anak terdaftar, per bulan</span>
      </figcaption>
      <div aria-hidden className="flex h-36 items-end gap-2 border-b border-border-default">
        {points.map((p) => {
          const share = p.total ? p.measured / p.total : 0;
          return (
            <span
              key={p.month}
              title={`${shortMonth(p.month)}: ${p.measured} dari ${p.total} anak (${formatPercent(share)})`}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="type-caption text-text-secondary">{p.total ? formatPercent(share) : "–"}</span>
              <span
                style={{ height: `${share * 100}%` }}
                className="w-full max-w-12 rounded-t-sm bg-accent-highlight transition-colors group-hover:bg-action-primary"
              />
            </span>
          );
        })}
      </div>
      <div aria-hidden className="flex gap-2">
        {points.map((p) => (
          <span key={p.month} className="flex flex-1 flex-col items-center type-caption text-text-secondary">
            <span>{shortMonth(p.month)}</span>
            <span>
              {p.measured}/{p.total}
            </span>
          </span>
        ))}
      </div>
    </figure>
  );
}
