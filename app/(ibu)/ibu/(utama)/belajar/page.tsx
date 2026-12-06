import { Disclaimer, TitleBar } from "@/components/ibu/app-bar";
import { LessonLink } from "@/components/ibu/lesson-link";
import { EmptyState } from "@/components/ui/empty-state";
import { requireMother } from "@/lib/auth/require-role";
import { lessons } from "@/lib/content";
import { listProgress } from "@/lib/db/queries/ibu";

export const metadata = { title: "Belajar" };

export default async function LessonsPage() {
  const profile = await requireMother();
  const progress = await listProgress(profile.id);
  const completed = new Set(progress.filter((p) => p.completedAt).map((p) => p.lessonSlug));
  const list = lessons().filter((l) => profile.onboardingTrack && l.tracks.includes(profile.onboardingTrack));
  return (
    <>
      <TitleBar title="Belajar" />
      <main className="flex flex-col gap-3 px-4 py-4">
        <p className="type-body text-text-secondary">
          {list.filter((l) => completed.has(l.slug)).length} dari {list.length} materi selesai
        </p>
        {list.length === 0 && <EmptyState title="Materi sedang disiapkan" />}
        {list.map((l) => (
          <LessonLink key={l.slug} lesson={l} done={completed.has(l.slug)} />
        ))}
        <Disclaimer pregnant={profile.onboardingTrack === "hamil"} />
      </main>
    </>
  );
}
