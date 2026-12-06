"use client";

import { Check, PartyPopper, X } from "lucide-react";
import { useState, useTransition } from "react";
import { submitQuiz, type QuizResult } from "@/app/(ibu)/ibu/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { SegmentBar } from "@/components/ui/progress-bar";
import type { Lesson } from "@/lib/content-schema";

type Props = {
  slug: string;
  lessonLabel: string;
  questions: Lesson["quiz"];
  next: { slug: string; title: string } | null;
  showRecipes: boolean;
};

function resultTitle({ score, total, passed }: { score: number; total: number; passed: boolean }) {
  if (score === total) return "Mantap!";
  return passed ? "Lulus. Materi selesai." : "Belum lulus. Coba lagi, ya.";
}

export function Quiz({ slug, lessonLabel, questions, next, showRecipes }: Props) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [pending, startTransition] = useTransition();

  const restart = () => {
    setAnswers([]);
    setIndex(0);
    setResult(null);
  };

  if (result && "score" in result) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="sr-only">Hasil kuis {lessonLabel}</h1>
        <Card tone={result.passed ? "surface" : "warm"} className="flex flex-col items-center gap-2 p-6 text-center">
          {result.score === result.total && <PartyPopper aria-hidden className="size-10 text-accent-warm" />}
          <p className="type-hero text-action-primary">
            {result.score}/{result.total}
          </p>
          <h2 className="type-heading">{resultTitle(result)}</h2>
          <p className="type-small text-text-secondary">
            {result.passed ? `${lessonLabel} selesai.` : "Lulus bila minimal 2 dari 3 benar."} Mengulang tidak dibatasi.
          </p>
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <h2 className="type-title">Langkah berikutnya</h2>
          {result.passed ? (
            <p className="type-body text-text-secondary">
              {showRecipes
                ? "Praktikkan sekarang: cari resep atau catat makan si kecil hari ini."
                : "Lanjut ke materi berikutnya."}
            </p>
          ) : (
            <p className="type-body text-text-secondary">Baca lagi kartunya, lalu coba kuis sekali lagi.</p>
          )}
          {!result.passed && (
            <>
              <Button onClick={restart}>Coba kuis lagi</Button>
              <ButtonLink variant="secondary" href={`/ibu/belajar/${slug}`}>
                Baca lagi
              </ButtonLink>
            </>
          )}
          {result.passed && showRecipes && <ButtonLink href="/ibu/resep">Lihat resep</ButtonLink>}
          {next && (
            <ButtonLink
              variant={result.passed && !showRecipes ? "primary" : "secondary"}
              href={`/ibu/belajar/${next.slug}`}
            >
              Materi berikutnya: {next.title}
            </ButtonLink>
          )}
          <div className="flex flex-wrap gap-2">
            {result.passed && (
              <Button variant="ghost" onClick={restart}>
                Ulangi kuis
              </Button>
            )}
            <ButtonLink variant="ghost" href="/ibu/belajar">
              Semua materi
            </ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const correct = chosen === question.answer;
  const last = index === questions.length - 1;

  const proceed = () => {
    if (!last) return setIndex(index + 1);
    startTransition(async () => {
      try {
        setResult(await submitQuiz({ slug, answers }));
      } catch {
        setResult({ error: "Hasil gagal disimpan. Periksa sambungan, lalu coba lagi." });
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="type-caption text-action-primary">
          KUIS · {lessonLabel.toUpperCase()} · SOAL {index + 1} DARI {questions.length}
        </p>
        <div className="w-32">
          <SegmentBar total={questions.length} filled={index + 1} />
        </div>
      </div>
      <h1 className="type-heading lg:type-heading-lg">{question.q}</h1>
      <div className="flex flex-col gap-3">
        {question.options.map((option, i) => {
          const isAnswer = answered && i === question.answer;
          const isWrong = answered && i === chosen && !correct;
          const style = isAnswer
            ? "border-thick border-status-normal-fg bg-status-normal-bg"
            : isWrong
              ? "border-thick border-status-bahaya-fg bg-status-bahaya-bg"
              : "border border-border-default bg-bg-surface";
          const mark = isAnswer
            ? "border-status-normal-fg bg-status-normal-fg text-text-on-primary"
            : isWrong
              ? "border-status-bahaya-fg bg-status-bahaya-fg text-text-on-primary"
              : "border-border-strong bg-bg-surface text-text-secondary";
          return (
            <button
              key={option.text}
              type="button"
              disabled={answered}
              onClick={() => setAnswers([...answers, i])}
              className={`flex min-h-14 items-start gap-3 rounded-md p-4 text-left ${style} ${answered ? "" : "hover:border-border-brand"}`}
            >
              <span
                aria-hidden
                className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border type-label ${mark}`}
              >
                {isAnswer ? <Check className="size-4" /> : isWrong ? <X className="size-4" /> : "ABCD"[i]}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="type-body">{option.text}</span>
                {answered && option.why && (
                  <span className={`type-small ${isAnswer ? "text-status-normal-fg" : "text-text-secondary"}`}>
                    {option.why}
                  </span>
                )}
              </span>
              {isAnswer && <span className="sr-only">(jawaban benar)</span>}
              {isWrong && <span className="sr-only">(pilihan Anda, belum tepat)</span>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <Card tone={correct ? "subtle" : "warm"} className="flex flex-col gap-1 p-4">
            <p className="type-body-strong">
              {correct
                ? "Benar."
                : `Belum tepat. Jawabannya: ${question.options[question.answer]?.text.toLowerCase()}.`}
            </p>
            {(question.explanation ?? question.options[question.answer]?.why) && (
              <p className="type-body">{question.explanation ?? question.options[question.answer]?.why}</p>
            )}
          </Card>
        )}
      </div>
      {result && "error" in result && <Notice tone="error">{result.error}</Notice>}
      <Button disabled={!answered || pending} onClick={proceed} className="lg:self-start lg:px-8">
        {pending ? "Menyimpan…" : last ? "Lihat hasil" : "Soal berikutnya"}
      </Button>
      {!answered && <p className="type-small text-text-secondary">Pilih satu jawaban untuk lanjut.</p>}
    </div>
  );
}
