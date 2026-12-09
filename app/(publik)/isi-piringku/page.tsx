import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { PiriCard } from "@/components/piri/piri-card";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLesson } from "@/lib/content";
import { plateExamples } from "@/lib/isi-piringku";

export const metadata = { title: "Isi Piringku" };

/** Tujuan QR kartu P3 (O-22). Publik, tanpa kuis tersimpan. */
export default function PublicPlatePage() {
  const lesson = getLesson("isi-piringku");
  if (!lesson) notFound();
  return (
    <>
      <h1 className="type-heading-lg">{lesson.title}</h1>
      <IsiPiringku title="Satu piring sekali makan" examples={plateExamples()} />
      <PiriCard />
      {lesson.cards.map((card) => (
        <Card key={card.title} className="flex flex-col gap-2 p-4">
          <h2 className="type-title">{card.title}</h2>
          <p className="type-body">{card.body}</p>
          <p className="type-caption text-text-secondary">Sumber: {card.source}</p>
        </Card>
      ))}
      {lesson.draft && <DraftNote />}
      <Disclaimer />
      <Card tone="subtle" className="flex flex-col gap-3 p-4">
        <p className="type-body">
          Mau lanjut belajar, mencoba kuis, dan melihat resep MP-ASI pangan lokal? Daftar gratis sebagai ibu.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/daftar">Daftar</ButtonLink>
          <ButtonLink variant="secondary" href="/masuk">
            Masuk
          </ButtonLink>
        </div>
      </Card>
      <Link href="/sumber" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
        Sumber pedoman aplikasi ini
      </Link>
    </>
  );
}
