import { Check } from "lucide-react";
import Link from "next/link";
import type { Lesson } from "@/lib/content-schema";
import { STAGES } from "@/lib/recommend";

type Props = {
  lessons: readonly Lesson[];
  done: ReadonlySet<string>;
  /** Materi yang sedang disarankan atau dibuka. */
  current: string | null;
};

const byStage = (lessons: readonly Lesson[]) =>
  STAGES.map((stage) => ({ ...stage, items: lessons.filter((l) => l.stage === stage.id) })).filter(
    (s) => s.items.length > 0,
  );

function StatusText({ done, current }: { done: boolean; current: boolean }) {
  if (done) return <span className="sr-only"> (selesai)</span>;
  if (current) return <span className="sr-only"> (disarankan sekarang)</span>;
  return null;
}

/** Jalur belajar 3 tahap dengan "pil" materi (wireframe W2). */
export function LearningPathPills({ lessons, done, current }: Props) {
  return (
    <ol className="flex flex-col">
      {byStage(lessons).map((stage, i) => (
        <li
          key={stage.id}
          className="grid gap-3 border-b border-dashed border-border-default py-4 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[150px_minmax(0,1fr)]"
        >
          <div>
            <p className="type-label">
              {i + 1} · {stage.label}
            </p>
            <p className="type-caption text-text-secondary">{stage.hint}</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {stage.items.map((l) => {
              const isDone = done.has(l.slug);
              const isCurrent = !isDone && l.slug === current;
              const style = isDone
                ? "border border-transparent bg-bg-subtle text-action-primary"
                : isCurrent
                  ? "border-thick border-border-brand bg-bg-surface text-text-primary"
                  : "border border-border-default bg-bg-surface text-text-primary hover:bg-bg-page";
              return (
                <li key={l.slug}>
                  <Link
                    href={`/ibu/belajar/${l.slug}`}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-sm px-3 type-label ${style}`}
                  >
                    {isDone ? (
                      <Check aria-hidden className="size-4" />
                    ) : (
                      <span
                        aria-hidden
                        className={`size-2 rounded-full ${isCurrent ? "bg-text-primary" : "border border-border-strong"}`}
                      />
                    )}
                    {l.shortTitle}
                    <StatusText done={isDone} current={isCurrent} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/** Daftar jalur belajar vertikal untuk sisi kiri halaman materi di desktop (wireframe W4). */
export function LearningPathList({ lessons, done, current }: Props) {
  return (
    <nav aria-label="Jalur belajar" className="flex flex-col gap-4">
      {byStage(lessons).map((stage, i) => (
        <div key={stage.id} className="flex flex-col gap-1">
          <p className="px-3 type-caption text-text-secondary">
            {i + 1} · {stage.label.toUpperCase()}
          </p>
          <ul className="flex flex-col gap-0.5">
            {stage.items.map((l) => {
              const isDone = done.has(l.slug);
              const isCurrent = l.slug === current;
              return (
                <li key={l.slug}>
                  <Link
                    href={`/ibu/belajar/${l.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-sm px-3 ${isCurrent ? "bg-bg-subtle type-label text-action-primary" : "type-small hover:bg-bg-surface"}`}
                  >
                    <span
                      aria-hidden
                      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full type-caption ${isDone ? "bg-border-brand text-text-on-primary" : isCurrent ? "bg-action-primary text-text-on-primary" : "border border-border-strong bg-bg-surface text-text-secondary"}`}
                    >
                      {isDone ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}
                    </span>
                    {l.shortTitle}
                    <StatusText done={isDone} current={false} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export { byStage };
