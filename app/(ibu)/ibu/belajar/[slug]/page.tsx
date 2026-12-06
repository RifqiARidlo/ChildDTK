import { notFound } from "next/navigation";
import { BackBar, Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { requireMother } from "@/lib/auth/require-role";
import { getLesson } from "@/lib/content";
import { today } from "@/lib/date";
import { selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { LessonCards } from "./lesson-cards";

export const metadata = { title: "Materi" };

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = await requireMother();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const { child } = await selectedChild(profile.id);
  const months = child ? ageMonths(daysBetween(child.birthDate, today())) : null;
  return (
    <>
      <BackBar title={`Materi ${lesson.order} · ${lesson.title}`} href="/ibu/belajar" />
      <main className="flex flex-col gap-4 px-4 py-4">
        <LessonCards slug={lesson.slug} cards={lesson.cards} months={profile.onboardingTrack === "balita" ? months : null} />
        {lesson.draft && <DraftNote />}
        <Disclaimer pregnant={profile.onboardingTrack === "hamil"} />
      </main>
    </>
  );
}
