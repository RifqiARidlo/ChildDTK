import type { ReactNode } from "react";
import Link from "next/link";
import { BrandBar, Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { ChildPicker } from "@/components/ibu/child-picker";
import { GrowthSummary } from "@/components/ibu/growth-summary";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { PiriCard } from "@/components/piri/piri-card";
import { LearningPathPills } from "@/components/ibu/learning-path";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar, ProgressRing } from "@/components/ui/progress-bar";
import { clinicalRules } from "@/config/clinical-rules";
import { features } from "@/config/features";
import type { Profile } from "@/lib/auth/require-role";
import { foodItems, tips } from "@/lib/content";
import { formatDate, today } from "@/lib/date";
import { foodKeysOn, listProgress, myChildMeasurements, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { parseCustomFood } from "@/lib/domain/custom-food";
import { computeMdd, FOOD_GROUPS, mddApplies } from "@/lib/domain/mdd";
import { plateChildNote, plateExamples, plateLinksByAge } from "@/lib/isi-piringku";
import { plateAgeFor } from "@/lib/isi-piringku-parts";
import { lessonsFor, nextLesson, suggestFood } from "@/lib/recommend";
import { HeadingIcon, Hero } from "@/components/ibu/hero";
import { ChartLine, Lightbulb, Salad } from "lucide-react";
import { PretermNotice } from "@/components/ui/preterm-notice";

export async function BalitaHome({ profile, dual }: { profile: Profile; dual?: ReactNode }) {
  const date = today();
  const { all, child } = await selectedChild(profile.id);
  if (!child) {
    return (
      <>
        <BrandBar />
        <main className="px-4 py-5 lg:px-8 lg:py-8">
          <EmptyState
            title="Belum ada data anak"
            body="Isi nama dan tanggal lahir anak untuk mulai."
            action={<ButtonLink href="/ibu/onboarding?jalur=balita">Isi data anak</ButtonLink>}
          />
        </main>
      </>
    );
  }
  const [keys, progress, growth] = await Promise.all([
    foodKeysOn(child.id, date),
    listProgress(profile.id),
    myChildMeasurements(profile.id, child.id),
  ]);
  const lastMeasured = growth.at(-1);
  const months = ageMonths(daysBetween(child.birthDate, date));
  const youngestChild = [...all].sort((a, b) => a.birthDate.localeCompare(b.birthDate)).at(-1);
  const youngest = youngestChild
    ? { name: youngestChild.name.split(" ")[0], months: ageMonths(daysBetween(youngestChild.birthDate, date)) }
    : null;
  const context = { track: "balita", months, trimester: null } as const;
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const track = lessonsFor(context);
  const doneCount = track.filter((l) => completed.has(l.slug)).length;
  const lesson = nextLesson(context, completed);
  const mdd = computeMdd([...foodItems().filter((f) => keys.includes(f.key)), ...keys.flatMap((k) => parseCustomFood(k) ?? [])]);
  const suggestion = suggestFood(mdd, foodItems());
  const groups = [...FOOD_GROUPS].sort(
    (a, b) => Number(mdd.emptyGroups.includes(a.id)) - Number(mdd.emptyGroups.includes(b.id)),
  );
  const tip = tips()[daysBetween("2026-01-01", date) % tips().length] ?? tips()[0];
  const target = clinicalRules.mdd.minGroups;
  const targetAt = `${(target / FOOD_GROUPS.length) * 100}%`;

  return (
    <>
      <BrandBar />
      <main className="flex flex-col gap-4 px-4 py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6 lg:px-8 lg:py-8">
        <Hero title={`Halo, ${profile.fullName}`} subtitle={dual ? "Mengasuh si kecil sambil hamil · belajar gizi 3 menit sehari." : "Belajar gizi seimbang untuk si kecil, 3 menit sehari."}>
          <ChildPicker
            selectedId={child.id}
            options={all.map((c) => ({
              id: c.id,
              label: `${c.name} · ${ageMonths(daysBetween(c.birthDate, date))} bulan`,
            }))}
          />
        </Hero>
        {dual}

        <div className="flex flex-col gap-4 lg:gap-6">
          <Card guide="beranda-belajar" tone="warm" className="flex items-center gap-6 p-4 lg:p-6">
            <div className="flex flex-1 flex-col gap-2">
              {lesson ? (
                <>
                  <p className="type-caption text-action-primary">LANJUTKAN BELAJAR</p>
                  <h2 className="type-title lg:type-heading">
                    {lesson.title}
                  </h2>
                  <p className="type-small text-text-secondary">
                    {lesson.cards.length} kartu · sekitar {lesson.minutes} menit, lalu kuis {lesson.quiz.length} soal
                  </p>
                </>
              ) : (
                <>
                  <p className="type-caption text-action-primary">JALUR BELAJAR</p>
                  <h2 className="type-title lg:type-heading">Semua materi untuk usia ini sudah selesai</h2>
                  <p className="type-small text-text-secondary">Ulangi kuis kapan saja untuk mengingat lagi.</p>
                </>
              )}
              <div className="lg:hidden">
                <ProgressBar value={track.length ? doneCount / track.length : 0} label="Materi selesai" />
                <p className="mt-1 type-caption text-text-secondary">
                  {doneCount} dari {track.length} materi selesai
                </p>
              </div>
              <div className="mt-1 flex flex-wrap gap-3">
                {lesson && <ButtonLink href={`/ibu/belajar/${lesson.slug}`}>Lanjut belajar</ButtonLink>}
                <ButtonLink variant="secondary" href="/ibu/belajar" className="max-lg:hidden">
                  Lihat semua materi
                </ButtonLink>
              </div>
            </div>
            <div className="max-lg:hidden">
              <ProgressRing done={doneCount} total={track.length} label="Materi selesai" />
            </div>
          </Card>

          <Card className="hidden flex-col gap-4 p-6 lg:flex">
            <h2 className="type-title">Jalur belajar untuk {months} bulan</h2>
            <LearningPathPills lessons={track} done={completed} current={lesson?.slug ?? null} />
          </Card>
        </div>

        <div className="flex flex-col gap-4 lg:gap-6">
          <Card guide="beranda-keragaman" className="flex flex-col gap-3 p-4 lg:p-5">
            <h2 className="flex items-center gap-3 type-title">
              <HeadingIcon tone="oat">
                <Salad />
              </HeadingIcon>
              Keragaman pangan hari ini
            </h2>
            {mddApplies(months) ? (
              <>
                <p className="flex items-center gap-3">
                  <span className="type-display text-text-brand">{mdd.score}/8</span>
                  <span className="type-small text-text-secondary">
                    kelompok pangan
                    <br />
                    target hari ini: minimal {target}
                  </span>
                </p>
                <div className="relative pb-5">
                  <ProgressBar value={mdd.score / FOOD_GROUPS.length} label="Kelompok pangan hari ini" />
                  <span aria-hidden className="absolute -top-1 h-4 w-0.5 bg-accent-plum" style={{ left: targetAt }} />
                  <span
                    aria-hidden
                    className="absolute top-4 -translate-x-1/2 type-caption text-status-risiko-fg"
                    style={{ left: targetAt }}
                  >
                    target {target}
                  </span>
                </div>
                {keys.length === 0 ? (
                  <p className="rounded-md bg-bg-page p-3 type-body">
                    Belum ada catatan hari ini. Catat makan pertama si kecil.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {groups.map((g) => (
                      <Chip key={g.id} state={mdd.presentGroups.includes(g.id) ? "done" : "default"}>
                        {g.shortLabel}
                        {!mdd.presentGroups.includes(g.id) && <span className="sr-only"> (belum)</span>}
                      </Chip>
                    ))}
                  </div>
                )}
                {mdd.achieved ? (
                  <p className="rounded-md bg-status-normal-bg p-3 type-body-strong">Target hari ini tercapai.</p>
                ) : (
                  keys.length > 0 &&
                  suggestion && (
                    <p className="rounded-md bg-bg-warm p-3 type-body">
                      <span className="type-body-strong">Tinggal {mdd.remaining} kelompok lagi. </span>
                      Coba {suggestion.food.name.toLowerCase()} untuk makan berikutnya.
                    </p>
                  )
                )}
                <div className="flex flex-wrap gap-3">
                  {!mdd.achieved && keys.length > 0 && suggestion?.hasRecipe ? (
                    <ButtonLink href={`/ibu/resep?bahan=${suggestion.food.key}`}>
                      Lihat resep {suggestion.food.name.toLowerCase()}
                    </ButtonLink>
                  ) : (
                    <ButtonLink variant={keys.length ? "secondary" : "primary"} href="/ibu/catat">
                      Catat makan
                    </ButtonLink>
                  )}
                </div>
                <p className="type-caption text-text-secondary">Sumber: {clinicalRules.mdd.source}</p>
              </>
            ) : (
              <p className="type-body">Skor keragaman pangan dihitung untuk anak usia 6–23 bulan.</p>
            )}
          </Card>

          <Card guide="beranda-tumbuh" className="flex flex-col gap-2 p-4 lg:p-5">
            <h2 className="flex items-center gap-3 type-title">
              <HeadingIcon tone="sea">
                <ChartLine />
              </HeadingIcon>
              Pantau tumbuh
            </h2>
            {lastMeasured ? (
              <>
                <p className="type-small text-text-secondary">Hasil ukur kader, {formatDate(lastMeasured.measuredOn)}</p>
                <GrowthSummary measurement={lastMeasured} />
              </>
            ) : (
              <p className="type-body">Belum ada hasil ukur dari Posyandu. Bawa anak ditimbang setiap bulan.</p>
            )}
            {child.bornPreterm === true && <PretermNotice audience="ibu" />}
            <Link href="/ibu/tumbuh" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
              {lastMeasured ? "Lihat grafik dan riwayat" : "Buka Pantau tumbuh"}
            </Link>
          </Card>

          {months >= features.isiPiringkuMinMonths && (
            <IsiPiringku
              linksByAge={plateLinksByAge()}
              defaultAge={plateAgeFor(youngest?.months ?? months)}
              ageHint={youngest ? `disarankan untuk ${youngest.name} (${youngest.months} bulan)` : undefined}
              childNote={plateChildNote()}
              examples={plateExamples()}
            />
          )}
          {months >= features.isiPiringkuMinMonths && <PiriCard />}
        </div>

        {tip && (
          <Card tone="warm" className="flex flex-col gap-1 p-4 lg:col-span-2 lg:p-6">
            <h2 className="flex items-center gap-3 type-title">
              <HeadingIcon tone="plum">
                <Lightbulb />
              </HeadingIcon>
              Tips hari ini
            </h2>
            <p className="type-body">{tip.text}</p>
            <p className="type-caption text-text-secondary">Sumber: {tip.source}</p>
            {tip.draft && <DraftNote />}
          </Card>
        )}
        <div className="lg:col-span-2">
          <Disclaimer />
        </div>
      </main>
    </>
  );
}
