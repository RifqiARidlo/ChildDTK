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
