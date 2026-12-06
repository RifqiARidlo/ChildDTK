import { BrandBar, Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { ChildPicker } from "@/components/ibu/child-picker";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { clinicalRules } from "@/config/clinical-rules";
import { features } from "@/config/features";
import type { Profile } from "@/lib/auth/require-role";
import { foodItems, tips } from "@/lib/content";
import { today } from "@/lib/date";
import { foodKeysOn, listProgress, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { computeMdd, FOOD_GROUPS, mddApplies } from "@/lib/domain/mdd";
import { lessonsFor, nextLesson, suggestFood } from "@/lib/recommend";

export async function BalitaHome({ profile }: { profile: Profile }) {
  const date = today();
  const { all, child } = await selectedChild(profile.id);
  if (!child) {
    return (
      <>
        <BrandBar />
        <main className="px-4 py-5">
          <EmptyState
            title="Belum ada data anak"
            body="Isi nama dan tanggal lahir anak untuk mulai."
            action={<ButtonLink href="/ibu/onboarding?jalur=balita">Isi data anak</ButtonLink>}
          />
        </main>
      </>
    );
  }
  const [keys, progress] = await Promise.all([foodKeysOn(child.id, date), listProgress(profile.id)]);
  const months = ageMonths(daysBetween(child.birthDate, date));
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const track = lessonsFor({ track: "balita", months, trimester: null });
  const doneCount = track.filter((l) => completed.has(l.slug)).length;
  const lesson = nextLesson({ track: "balita", months, trimester: null }, completed);
  const mdd = computeMdd(foodItems().filter((f) => keys.includes(f.key)));
  const suggestion = suggestFood(mdd, foodItems());
  const groups = [...FOOD_GROUPS].sort(
    (a, b) => Number(mdd.emptyGroups.includes(a.id)) - Number(mdd.emptyGroups.includes(b.id)),
  );
  const tip = tips()[daysBetween("2026-01-01", date) % tips().length] ?? tips()[0];

  return (
    <>
      <BrandBar />
      <main className="flex flex-col gap-4 px-4 py-5">
        <div className="flex flex-col items-start gap-1">
          <h1 className="type-heading-lg">Halo, {profile.fullName}</h1>
          <p className="type-body text-text-secondary">Belajar gizi seimbang untuk si kecil, 3 menit sehari.</p>
          <ChildPicker
            selectedId={child.id}
            options={all.map((c) => ({
              id: c.id,
              label: `${c.name} · ${ageMonths(daysBetween(c.birthDate, date))} bulan`,
            }))}
          />
        </div>

        {lesson && (
          <Card tone="subtle" className="flex flex-col gap-2 p-4">
            <p className="type-caption text-action-primary">LANJUTKAN BELAJAR</p>
            <h2 className="type-title">
              Materi {lesson.order} · {lesson.title}
            </h2>
            <p className="type-small text-text-secondary">
              {lesson.cards.length} kartu · sekitar {lesson.minutes} menit · {doneCount}/{track.length} materi selesai
            </p>
            <ProgressBar value={track.length ? doneCount / track.length : 0} label="Materi selesai" />
            <ButtonLink href={`/ibu/belajar/${lesson.slug}`}>Lanjut belajar</ButtonLink>
          </Card>
        )}

        <Card className="flex flex-col gap-3 p-4">
          <h2 className="type-title">Keragaman pangan hari ini</h2>
          {mddApplies(months) ? (
            <>
              <p className="flex items-center gap-3">
                <span className="type-display text-text-brand">{mdd.score}/8</span>
                <span className="type-small text-text-secondary">
                  kelompok pangan
                  <br />
                  target minimal {clinicalRules.mdd.minGroups}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {groups.map((g) => (
                  <Chip key={g.id} state={mdd.presentGroups.includes(g.id) ? "done" : "default"}>
                    {g.shortLabel}
                  </Chip>
                ))}
              </div>
              {mdd.achieved ? (
                <div className="rounded-md bg-status-normal-bg p-3">
                  <p className="type-body-strong">Target hari ini tercapai.</p>
                </div>
              ) : (
                suggestion && (
                  <div className="rounded-md bg-bg-warm p-3">
                    <p className="type-body-strong">Tinggal {mdd.remaining} kelompok lagi.</p>
                    <p className="type-body">Coba {suggestion.food.name.toLowerCase()} untuk makan berikutnya.</p>
                  </div>
                )
              )}
              {!mdd.achieved && suggestion?.hasRecipe ? (
                <ButtonLink variant="secondary" href={`/ibu/resep?bahan=${suggestion.food.key}`}>
                  Lihat resep {suggestion.food.name.toLowerCase()}
                </ButtonLink>
              ) : (
                <ButtonLink variant="secondary" href="/ibu/catat">
                  Catat makan
                </ButtonLink>
              )}
              <p className="type-caption text-text-secondary">Sumber: {clinicalRules.mdd.source}</p>
            </>
          ) : (
            <p className="type-body">Skor keragaman pangan dihitung untuk anak usia 6–23 bulan.</p>
          )}
        </Card>

        {features.isiPiringkuBalita && <IsiPiringku />}

        {tip && (
          <Card tone="warm" className="flex flex-col gap-1 p-4">
            <h2 className="type-label">Tips hari ini</h2>
            <p className="type-body">{tip.text}</p>
            <p className="type-caption text-text-secondary">Sumber: {tip.source}</p>
            {tip.draft && <DraftNote />}
          </Card>
        )}
        <Disclaimer />
      </main>
    </>
  );
}
