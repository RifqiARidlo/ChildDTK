import { notFound } from "next/navigation";
import { BackBar, DraftNote } from "@/components/ibu/app-bar";
import { requireMother } from "@/lib/auth/require-role";
import { getLesson, lessons } from "@/lib/content";
import { Quiz } from "./quiz";

export const metadata = { title: "Kuis" };

export default async function QuizPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireMother();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const next = lessons().find((l) => l.tracks.some((t) => lesson.tracks.includes(t)) && l.order > lesson.order);
  return (
    <>
      <BackBar title={`Kuis · Materi ${lesson.order}`} href={`/ibu/belajar/${lesson.slug}`} />
      <main className="flex flex-col gap-4 px-4 py-4">
        <Quiz
          slug={lesson.slug}
          questions={lesson.quiz}
          next={next ? { slug: next.slug, title: next.title } : null}
          showRecipes={lesson.tracks.includes("balita")}
        />
        {lesson.draft && <DraftNote />}
      </main>
    </>
  );
}
