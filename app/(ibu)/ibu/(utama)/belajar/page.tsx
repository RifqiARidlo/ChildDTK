import Link from "next/link";
import { Disclaimer, TitleBar } from "@/components/ibu/app-bar";
import { byStage } from "@/components/ibu/learning-path";
import { LessonLink, STAGE_TONE } from "@/components/ibu/lesson-link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar, ProgressRing } from "@/components/ui/progress-bar";
import { requireMother } from "@/lib/auth/require-role";
import { today } from "@/lib/date";
import { DualFocus } from "@/components/ibu/dual-focus";
import { activePregnancy, listProgress, motherSituation, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween, gestationalAge } from "@/lib/domain/age";
import { lessonsFor, nextLesson } from "@/lib/recommend";

export const metadata = { title: "Belajar" };

async function contextFor(profileId: string, track: "balita" | "hamil") {
  const date = today();
  if (track === "hamil") {
    const pregnancy = await activePregnancy(profileId);
    const trimester = pregnancy ? (gestationalAge(pregnancy.lmpDate, date)?.trimester ?? null) : null;
    return { track, months: null, trimester, label: trimester ? `trimester ${trimester}` : null };
  }
  const { child } = await selectedChild(profileId);
  const months = child ? ageMonths(daysBetween(child.birthDate, date)) : null;
  return { track, months, trimester: null, label: months !== null ? `${child?.name}, ${months} bulan` : null };
}

export default async function LessonsPage() {
  const profile = await requireMother();
  const [{ label, ...context }, progress, situation] = await Promise.all([
    contextFor(profile.id, profile.onboardingTrack),
    listProgress(profile.id),
    motherSituation(profile.id),
  ]);
  // Daftar ibu hamil tidak disaring trimester agar semua materi jalur hamil tetap bisa dibuka.
  const listContext = { ...context, trimester: null };
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const perfect = new Set(progress.filter((p) => p.completedAt && p.bestScore >= 3).map((p) => p.lessonSlug));
  const list = lessonsFor(listContext);
  const next = nextLesson(listContext, completed);
  const doneCount = list.filter((l) => completed.has(l.slug)).length;

  return (
    <>
      <TitleBar title="Belajar" subtitle="Dari tahu, ke paham, ke praktik: baca 4 kartu lalu jawab 3 soal." />
      <main className="flex flex-col gap-5 px-4 py-4 lg:gap-8 lg:px-8 lg:py-6">
        <DualFocus situation={situation} focus={profile.onboardingTrack} />
        <Card tone="subtle" className="flex items-center gap-5 p-4 lg:p-6">
          <div className="flex flex-1 flex-col gap-2">
            <p className="type-caption text-action-primary">JALUR BELAJAR{label ? ` · ${label.toUpperCase()}` : ""}</p>
            <h2 className="type-title lg:type-heading">
              {doneCount} dari {list.length} materi selesai
            </h2>
            <div className="lg:hidden">
              <ProgressBar value={list.length ? doneCount / list.length : 0} label="Materi selesai" />
            </div>
            <p className="type-small text-text-secondary">
              Materi selesai bila kuis benar minimal 2 dari 3. Boleh diulang.
            </p>
            {next && (
              <ButtonLink href={`/ibu/belajar/${next.slug}`} className="self-start">
                {doneCount ? "Lanjut" : "Mulai"}: {next.shortTitle}
              </ButtonLink>
            )}
          </div>
          <div className="max-lg:hidden">
            <ProgressRing done={doneCount} total={list.length} label="Materi selesai" />
          </div>
        </Card>

        {list.length === 0 && <EmptyState title="Materi sedang disiapkan" />}
        {byStage(list).map((stage, i) => (
          <section key={stage.id} className="flex flex-col gap-3">
            <div>
              <h2 className="flex items-center gap-2 type-title">
                <span aria-hidden className={`inline-flex size-8 items-center justify-center rounded-full type-label ${STAGE_TONE[stage.id]}`}>
                  {i + 1}
                </span>
                {stage.label}
              </h2>
              <p className="type-small text-text-secondary">{stage.hint}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {stage.items.map((l) => (
                <LessonLink
                  key={l.slug}
                  lesson={l}
                  done={completed.has(l.slug)}
                  perfect={perfect.has(l.slug)}
                  suggested={l.slug === next?.slug}
                  showStage={false}
                />
              ))}
            </div>
          </section>
        ))}
        <Link href="/sumber" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
          Semua sumber pedoman
        </Link>
        <Disclaimer pregnant={profile.onboardingTrack === "hamil"} />
      </main>
    </>
  );
}
