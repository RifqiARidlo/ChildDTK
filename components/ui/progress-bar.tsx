export function ProgressBar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-2 w-full overflow-hidden rounded-full bg-border-default"
    >
      <div className="h-full rounded-full bg-border-brand" style={{ width: `${percent}%` }} />
    </div>
  );
}

/** Lingkar progres "4/10 selesai" (wireframe W2). */
export function ProgressRing({ done, total, label }: { done: number; total: number; label: string }) {
  const value = total ? Math.min(1, done / total) : 0;
  const circumference = 2 * Math.PI * 42;
  return (
    <div role="img" aria-label={`${label}: ${done} dari ${total}`} className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-bg-surface" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${value * circumference} ${circumference}`}
          className="stroke-border-brand"
        />
      </svg>
      <span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="type-heading text-action-primary">
          {done}/{total}
        </span>
        <span className="type-caption text-text-secondary">selesai</span>
      </span>
    </div>
  );
}

/** Titik posisi kartu/soal: yang aktif lebih panjang. */
export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div aria-hidden className="flex justify-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full ${i === current ? "w-8" : "w-5"} ${i <= current ? "bg-border-brand" : "bg-border-default"}`}
        />
      ))}
    </div>
  );
}

export function SegmentBar({ total, filled }: { total: number; filled: number }) {
  return (
    <div aria-hidden className="flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-2 flex-1 rounded-full ${i < filled ? "bg-border-brand" : "bg-border-default"}`} />
      ))}
    </div>
  );
}
