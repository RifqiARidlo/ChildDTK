import { BrandBar, Disclaimer } from "@/components/ibu/app-bar";
import { LessonLink } from "@/components/ibu/lesson-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipButton } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProvisionalBadge } from "@/components/ui/status-badge";
import { clinicalRules } from "@/config/clinical-rules";
import type { Profile } from "@/lib/auth/require-role";
import { lessons } from "@/lib/content";
import { formatDate, today } from "@/lib/date";
import { activePregnancy, listProgress, listReminders } from "@/lib/db/queries/ibu";
import { gestationalAge } from "@/lib/domain/age";
import { lessonFits } from "@/lib/recommend";
import { deleteReminder, toggleReminder } from "../../actions";
import { AncReminderForm } from "./anc-reminder-form";

export async function HamilHome({ profile }: { profile: Profile }) {
  const date = today();
  const [pregnancy, reminders, progress] = await Promise.all([
    activePregnancy(profile.id),
    listReminders(profile.id),
    listProgress(profile.id),
  ]);
  const gestation = pregnancy && gestationalAge(pregnancy.lmpDate, date);
  if (!pregnancy || !gestation) {
    return (
      <>
        <BrandBar />
        <main className="px-4 py-5">
          <EmptyState
            title="Belum ada data kehamilan"
            body="Isi hari pertama haid terakhir untuk mulai."
            action={<ButtonLink href="/ibu/onboarding?jalur=hamil">Isi data kehamilan</ButtonLink>}
          />
        </main>
      </>
    );
  }
  const context = { track: "hamil", months: null, trimester: gestation.trimester } as const;
  const list = lessons().filter((l) => l.track === "hamil" && lessonFits(l, context));
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));

  return (
    <>
      <BrandBar remindersHref="#pengingat" />
      <main className="flex flex-col gap-4 px-4 py-5">
        <div className="flex flex-col gap-1">
          <h1 className="type-heading-lg">Halo, {profile.fullName}</h1>
          <p className="type-small text-text-secondary">Jalur ibu hamil · 1000 Hari Pertama Kehidupan</p>
        </div>

        <Card tone="warm" className="flex flex-col items-start gap-2 p-4">
          <p className="type-caption text-text-secondary">USIA KEHAMILAN</p>
          <h2 className="type-title">
            Minggu ke-{gestation.weeks} · Trimester {gestation.trimester}
          </h2>
          <ProgressBar value={gestation.progress} label="Perjalanan kehamilan" />
          <p className="type-small text-text-secondary">
            Perkiraan lahir: {formatDate(gestation.dueDate)}, dihitung dari HPHT {formatDate(pregnancy.lmpDate)}
          </p>
          {clinicalRules.pregnancy.provisional && <ProvisionalBadge>Perhitungan sementara</ProvisionalBadge>}
        </Card>

        <Card id="pengingat" className="flex flex-col gap-3 p-4">
          <h2 className="type-title">Pengingat hari ini</h2>
          {reminders.length === 0 && <p className="type-body text-text-secondary">Belum ada pengingat.</p>}
          {reminders.map((r) => {
            const done = r.type === "ttd" ? r.doneOn === date : r.doneOn !== null;
            return (
              <div
                key={r.id}
                className={`flex items-center gap-3 rounded-md p-3 ${done ? "bg-status-normal-bg" : "bg-bg-page"}`}
              >
                <div className="flex-1">
                  <p className="type-body-strong">
                    {r.type === "ttd" ? "Tablet tambah darah" : "Kontrol ANC berikutnya"}
                  </p>
                  <p className="type-small text-text-secondary">
                    {r.dueOn ? `${formatDate(r.dueOn)} · ` : ""}
                    {r.label}
                  </p>
                  {r.type === "anc" && (
                    <form action={deleteReminder}>
                      <input type="hidden" name="id" value={r.id} />
                      <Button type="submit" variant="ghost" className="-ml-5">
                        Hapus
                      </Button>
                    </form>
                  )}
                </div>
                <form action={toggleReminder}>
                  <input type="hidden" name="id" value={r.id} />
                  <ChipButton type="submit" state={done ? "done" : "default"} aria-pressed={done}>
                    Sudah
                  </ChipButton>
                </form>
              </div>
            );
          })}
          <AncReminderForm minDate={date} />
        </Card>

        <section className="flex flex-col gap-3">
          <h2 className="type-title">Materi untuk trimester {gestation.trimester}</h2>
          {list.length === 0 && <p className="type-body text-text-secondary">Materi sedang disiapkan.</p>}
          {list.map((l) => (
            <LessonLink key={l.slug} lesson={l} done={completed.has(l.slug)} />
          ))}
        </section>
        <Disclaimer pregnant />
      </main>
    </>
  );
}
