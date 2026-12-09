import { BookOpen, Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Chip } from "@/components/ui/chip";
import type { Lesson } from "@/lib/content-schema";

/** Nama tahap sebagai keterangan kartu (pengganti nomor materi, catatan Nayla 9 Des 2026). */
const STAGE_LABEL: Record<Lesson["stage"], string> = { pahami: "Pahami", praktikkan: "Praktikkan", pantau: "Pantau & jaga" };

/** Warna tiap tahap belajar (hiasan, D-034): Pahami = laut, Praktikkan = zaitun, Pantau & jaga = plum. */
export const STAGE_TONE: Record<Lesson["stage"], string> = {
  pahami: "bg-bg-sea text-accent-sea",
  praktikkan: "bg-bg-olive text-accent-olive",
  pantau: "bg-bg-plum text-accent-plum",
};

export function LessonLink({
  lesson,
  done,
  suggested = false,
  perfect = false,
  showStage = true,
}: {
  lesson: Lesson;
  done: boolean;
  suggested?: boolean;
  perfect?: boolean;
  /** Sembunyikan nama tahap bila daftar sudah dikelompokkan per tahap (halaman Belajar). */
  showStage?: boolean;
}) {
  return (
    <Link
      href={`/ibu/belajar/${lesson.slug}`}
      className="flex h-full items-center gap-3 rounded-lg border border-border-default bg-bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-border-brand hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span
        aria-hidden
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-md type-label ${done ? "bg-border-brand text-text-on-primary" : STAGE_TONE[lesson.stage]}`}
      >
        {done ? <Check className="size-5" /> : <BookOpen className="size-5" />}
      </span>
      <span className="flex flex-1 flex-col items-start gap-1">
        {showStage && <span className="type-caption text-text-secondary">{STAGE_LABEL[lesson.stage]}</span>}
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
