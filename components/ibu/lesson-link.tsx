import { BookOpen, Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Lesson } from "@/lib/content-schema";

export function LessonLink({ lesson, done }: { lesson: Lesson; done: boolean }) {
  return (
    <Link
      href={`/ibu/belajar/${lesson.slug}`}
      className="flex items-center gap-3 rounded-lg border border-border-default bg-bg-surface p-4"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-subtle">
        <BookOpen aria-hidden className="size-5 text-text-brand" />
      </span>
      <span className="flex-1">
        <span className="block type-body-strong">{lesson.title}</span>
        <span className="block type-small text-text-secondary">
          {lesson.minutes} menit · kuis {lesson.quiz.length} soal
        </span>
        {done && (
          <span className="mt-1 inline-flex items-center gap-1 type-label text-status-normal-fg">
            <Check aria-hidden className="size-4" />
            Selesai
          </span>
        )}
      </span>
      <ChevronRight aria-hidden className="size-5 text-text-secondary" />
    </Link>
  );
}
