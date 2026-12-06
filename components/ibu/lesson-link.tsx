import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Chip } from "@/components/ui/chip";
import type { Lesson } from "@/lib/content-schema";

export function LessonLink({
  lesson,
  done,
  suggested = false,
  perfect = false,
}: {
  lesson: Lesson;
  done: boolean;
  suggested?: boolean;
  perfect?: boolean;
}) {
  return (
    <Link
      href={`/ibu/belajar/${lesson.slug}`}
      className="flex h-full items-center gap-3 rounded-lg border border-border-default bg-bg-surface p-4 hover:border-border-brand"
    >
      <span
        aria-hidden
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-md type-label ${done ? "bg-border-brand text-text-on-primary" : "bg-bg-subtle text-action-primary"}`}
      >
        {done ? <Check className="size-5" /> : lesson.order}
      </span>
      <span className="flex flex-1 flex-col items-start gap-1">
        <span className="type-caption text-text-secondary">Materi {lesson.order}</span>
        <span className="type-body-strong">{lesson.title}</span>
        <span className="flex flex-wrap gap-1.5">
          <Chip>{lesson.minutes} menit</Chip>
          <Chip>Kuis {lesson.quiz.length} soal</Chip>
          {done && <Chip state="done">{perfect ? "Mantap" : "Selesai"}</Chip>}
          {!done && suggested && <Chip state="selected">Disarankan</Chip>}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-text-secondary" />
    </Link>
  );
}
