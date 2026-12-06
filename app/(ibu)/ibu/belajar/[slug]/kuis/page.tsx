import { notFound } from "next/navigation";
import { BackBar, DraftNote } from "@/components/ibu/app-bar";
import { Card } from "@/components/ui/card";
import { requireMother } from "@/lib/auth/require-role";
import { getLesson } from "@/lib/content";
import { today } from "@/lib/date";
import { listProgress, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { nextLesson } from "@/lib/recommend";
import { Quiz } from "./quiz";

export const metadata = { title: "Kuis" };

export default async function QuizPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await requireMother();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const track = profile.onboardingTrack;
  const [{ child }, progress] = await Promise.all([selectedChild(profile.id), listProgress(profile.id)]);
  const months = track === "balita" && child ? ageMonths(daysBetween(child.birthDate, today())) : null;
  const done = new Set([...progress.filter((p) => p.completedAt).map((p) => p.lessonSlug), lesson.slug]);
  const next = nextLesson({ track, months, trimester: null }, done);
  const sources = [...new Set(lesson.cards.map((c) => c.source))];

  return (
    <>
      <BackBar title={`Kuis · Materi ${lesson.order}`} href={`/ibu/belajar/${lesson.slug}`} />
      <main className="flex flex-col gap-4 px-4 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8 lg:px-8">
        <div className="flex min-w-0 flex-col gap-4">
          <Quiz
            slug={lesson.slug}
            lessonLabel={`Materi ${lesson.order}`}
            questions={lesson.quiz}
            next={next ? { slug: next.slug, title: next.title } : null}
            showRecipes={track === "balita"}
          />
          <div className="lg:hidden">{lesson.draft && <DraftNote />}</div>
        </div>
        <aside aria-label="Sumber jawaban" className="hidden flex-col gap-4 lg:sticky lg:top-24 lg:flex">
          <Card className="flex flex-col gap-3 p-5">
            <div>
              <h2 className="type-title">Sumber jawaban ini</h2>
              <p className="type-small text-text-secondary">
                Materi {lesson.order} · {lesson.title}
              </p>
            </div>
            <ul className="flex flex-col divide-y divide-border-default border-t border-border-default">
              {sources.map((s) => (
                <li key={s} className="py-2.5 type-small">
                  {s}
                </li>
              ))}
            </ul>
            <p className="rounded-md bg-status-waspada-bg p-3 type-small">
              Skor kuis tidak menilai Anda sebagai ibu. Ulang kapan saja sampai paham.
            </p>
            {lesson.draft && <DraftNote />}
          </Card>
        </aside>
      </main>
    </>
  );
}
