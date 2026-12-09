import type { ReactNode } from "react";
import Link from "next/link";
import { BrandBar, Disclaimer } from "@/components/ibu/app-bar";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { LessonLink } from "@/components/ibu/lesson-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipButton } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProvisionalBadge } from "@/components/ui/status-badge";
import { clinicalRules } from "@/config/clinical-rules";
import type { Profile } from "@/lib/auth/require-role";
import { formatDate, today } from "@/lib/date";
import { activePregnancy, listProgress, listReminders } from "@/lib/db/queries/ibu";
import { gestationalAge } from "@/lib/domain/age";
import { plateExamples, plateLinks } from "@/lib/isi-piringku";
import { lessonsFor } from "@/lib/recommend";
import { deleteReminder, toggleReminder } from "../../actions";
import { AncReminderForm } from "./anc-reminder-form";
import { HeadingIcon, Hero } from "@/components/ibu/hero";
import { Bell } from "lucide-react";

/** Jumlah kartu materi yang tampil di beranda versi HP. */
const MOBILE_LESSONS = 3;

/** Penempatan baris desktop; bergeser satu baris bila kartu ganda (D-035) tampil di bawah sapaan. */
const ROWS = {
  single: { reminders: "lg:row-start-2", lessons: "lg:row-start-3", plate: "lg:row-start-4" },
  dual: { reminders: "lg:row-start-3", lessons: "lg:row-start-4", plate: "lg:row-start-5" },
};

export async function HamilHome({ profile, dual }: { profile: Profile; dual?: ReactNode }) {
  const rows = ROWS[dual ? "dual" : "single"];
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
        <main className="px-4 py-5 lg:px-8 lg:py-8">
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
  const list = lessonsFor(context);
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const suggested = list.find((l) => !completed.has(l.slug))?.slug;

  return (
    <>
      <BrandBar />
      <main className="flex flex-col gap-4 px-4 py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6 lg:px-8 lg:py-8">
        <Hero title={`Halo, ${profile.fullName}`} subtitle={dual ? "Hamil sambil mengasuh si kecil · 1000 Hari Pertama Kehidupan" : "Jalur ibu hamil · 1000 Hari Pertama Kehidupan"} />
        {dual}
        <Card guide="hamil-usia" tone="warm" className="flex flex-col items-start gap-2 p-4 lg:col-start-1 lg:p-6">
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
        <Card id="pengingat" guide="hamil-pengingat" className={`flex flex-col gap-3 p-4 lg:col-start-2 lg:row-span-2 lg:p-5 ${rows.reminders}`}>
          <h2 className="flex items-center gap-3 type-title">
            <HeadingIcon tone="oat">
              <Bell />
            </HeadingIcon>
            Pengingat hari ini
          </h2>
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
        <section data-guide="hamil-materi" className={`flex flex-col gap-3 lg:col-start-1 lg:row-span-2 ${rows.lessons}`}>
          <h2 className="type-title">Materi untuk trimester {gestation.trimester}</h2>
          {list.length === 0 && <p className="type-body text-text-secondary">Materi sedang disiapkan.</p>}
          <div className="grid gap-3 xl:grid-cols-2">
            {list.map((l, i) => (
              // Di HP cukup 3 materi pertama supaya beranda tidak terlalu panjang; sisanya lewat "Lihat semua".
              <div key={l.slug} className={i >= MOBILE_LESSONS ? "max-lg:hidden" : undefined}>
                <LessonLink lesson={l} done={completed.has(l.slug)} suggested={l.slug === suggested} />
              </div>
            ))}
          </div>
          {list.length > MOBILE_LESSONS && (
            <Link
              href="/ibu/belajar"
              className="inline-flex min-h-12 items-center self-start type-body-strong text-text-brand lg:hidden"
            >
              Lihat semua materi ({list.length})
            </Link>
          )}
        </section>
        <div className={`lg:col-start-2 ${rows.plate}`}>
          <IsiPiringku
            links={plateLinks({ withRecipes: false })}
            examples={plateExamples()}
            lessonLink={{ href: "/ibu/belajar/gizi-ibu-hamil", label: "Pelajari materi Isi Piringku ibu hamil" }}
          />
        </div>
        <div className="lg:col-span-2">
          <Disclaimer pregnant />
        </div>
      </main>
    </>
  );
}
