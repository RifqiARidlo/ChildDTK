import { notFound } from "next/navigation";
import { BackBar, Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { LearningPathList } from "@/components/ibu/learning-path";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireMother } from "@/lib/auth/require-role";
import { getLesson } from "@/lib/content";
import { today } from "@/lib/date";
import { listProgress, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { lessonsFor, STAGES } from "@/lib/recommend";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { plateChildNote, plateExamples, plateLinks, plateLinksByAge } from "@/lib/isi-piringku";
import { plateAgeFor } from "@/lib/isi-piringku-parts";
import { LessonCards } from "./lesson-cards";

export const metadata = { title: "Materi" };

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await requireMother();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const track = profile.onboardingTrack;
  const [{ all, child }, progress] = await Promise.all([selectedChild(profile.id), listProgress(profile.id)]);
  const youngest = [...all].sort((a, b) => a.birthDate.localeCompare(b.birthDate)).at(-1);
  const youngestMonths = youngest ? ageMonths(daysBetween(youngest.birthDate, today())) : null;
  const months = track === "balita" && child ? ageMonths(daysBetween(child.birthDate, today())) : null;
  const path = lessonsFor({ track, months, trimester: null });
  const done = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const stage = STAGES.find((s) => s.id === lesson.stage);
  const sources = [...new Set(lesson.cards.map((c) => c.source))];

  return (
    <>
      <BackBar title={`Materi ${lesson.order} · ${lesson.shortTitle}`} href="/ibu/belajar" />
      <main className="flex flex-col gap-4 px-4 py-4 lg:grid lg:grid-cols-[230px_minmax(0,1fr)_300px] lg:items-start lg:gap-8 lg:px-8 lg:py-4">
        <div className="hidden lg:block">
          <LearningPathList lessons={path} done={done} current={lesson.slug} />
        </div>
        <div className="relative flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="hidden type-small text-text-secondary lg:block">
              Belajar › {stage?.label} › <span className="type-label text-action-primary">Materi {lesson.order}</span>
            </p>
            <h1 className="sr-only lg:not-sr-only lg:type-hero">{lesson.title}</h1>
          </div>
          <LessonCards slug={lesson.slug} cards={lesson.cards} months={months} />
          {lesson.slug === "isi-piringku" &&
            (track === "balita" ? (
              <IsiPiringku
                title="Coba piringnya"
                linksByAge={plateLinksByAge()}
                defaultAge={plateAgeFor(youngestMonths ?? 24)}
                ageHint={
                  youngest && youngestMonths !== null
                    ? `disarankan untuk ${youngest.name.split(" ")[0]} (${youngestMonths} bulan)`
                    : undefined
                }
                childNote={plateChildNote()}
                examples={plateExamples()}
              />
            ) : (
              <IsiPiringku title="Coba piringnya" links={plateLinks({ withRecipes: false })} examples={plateExamples()} />
            ))}
          <div className="flex flex-col gap-2 lg:hidden">
            {lesson.draft && <DraftNote />}
            <Disclaimer pregnant={track === "hamil"} />
          </div>
        </div>
        <aside aria-label="Sumber dan kuis" className="hidden flex-col gap-4 lg:sticky lg:top-24 lg:flex">
          <Card className="flex flex-col gap-3 p-5">
            <div>
              <h2 className="type-title">Sumber pedoman materi ini</h2>
              <p className="type-small text-text-secondary">Setiap kartu menyebut sumbernya.</p>
            </div>
            <ul className="flex flex-col divide-y divide-border-default border-t border-border-default">
              {sources.map((s) => (
                <li key={s} className="py-2.5 type-small">
                  {s}
                </li>
              ))}
            </ul>
            <p className="rounded-md bg-status-waspada-bg p-3 type-small">
              Edukasi umum, bukan diagnosis.{" "}
              {track === "hamil" ? "Ikuti anjuran bidan/dokter dan Buku KIA." : "Konsultasikan ke tenaga kesehatan."}
            </p>
            {lesson.draft && <DraftNote />}
          </Card>
          <ButtonLink href={`/ibu/belajar/${lesson.slug}/kuis`}>Mulai kuis ({lesson.quiz.length} soal)</ButtonLink>
        </aside>
      </main>
    </>
  );
}
