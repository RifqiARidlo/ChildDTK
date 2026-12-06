"use client";

import { Check, X } from "lucide-react";
import { useState, useTransition } from "react";
import { submitQuiz, type QuizResult } from "@/app/(ibu)/ibu/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { StepDots } from "@/components/ui/progress-bar";
import type { Lesson } from "@/lib/content-schema";

type Props = {
  slug: string;
  questions: Lesson["quiz"];
  next: { slug: string; title: string } | null;
  showRecipes: boolean;
};

export function Quiz({ slug, questions, next, showRecipes }: Props) {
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
      <Card tone={result.passed ? "subtle" : "warm"} className="flex flex-col gap-3 p-5">
        <p className="type-caption text-text-secondary">HASIL KUIS</p>
        <h1 className="type-heading">{result.passed ? "Lulus. Materi selesai." : "Belum lulus. Coba lagi, ya."}</h1>
        <p className="flex items-center gap-3">
          <span className="type-display text-text-brand">
            {result.score}/{result.total}
          </span>
          <span className="type-body">jawaban benar. Lulus bila minimal 2 dari 3.</span>
        </p>
        {!result.passed && <Button onClick={restart}>Ulangi kuis</Button>}
        {next && (
          <ButtonLink variant={result.passed ? "primary" : "secondary"} href={`/ibu/belajar/${next.slug}`}>
            Materi berikutnya: {next.title}
          </ButtonLink>
        )}
        {showRecipes && (
          <ButtonLink variant="secondary" href="/ibu/resep">
            Lihat resep
          </ButtonLink>
        )}
        {result.passed && (
          <Button variant="ghost" onClick={restart}>
            Ulangi kuis
          </Button>
        )}
        <ButtonLink variant="ghost" href="/ibu/belajar">
          Semua materi
        </ButtonLink>
      </Card>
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
      <StepDots total={questions.length} current={index} />
      <p className="type-caption text-text-brand">
        SOAL {index + 1} DARI {questions.length}
      </p>
      <h1 className="type-heading">{question.q}</h1>
      {question.options.map((option, i) => {
        const isAnswer = answered && i === question.answer;
        const isWrong = answered && i === chosen && !correct;
        const style = isAnswer
          ? "border-thick border-status-normal-fg bg-status-normal-bg"
          : isWrong
            ? "border-thick border-status-bahaya-fg bg-status-bahaya-bg"
            : "border border-border-default bg-bg-surface";
        const mark = isAnswer
          ? "border-status-normal-fg text-status-normal-fg"
          : isWrong
            ? "border-status-bahaya-fg text-status-bahaya-fg"
            : "border-border-strong text-text-secondary";
        return (
          <button
            key={option.text}
            type="button"
            disabled={answered}
            onClick={() => setAnswers([...answers, i])}
            className={`flex min-h-14 items-center gap-3 rounded-md p-4 text-left type-body ${style}`}
          >
            <span
              aria-hidden
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border bg-bg-surface type-label ${mark}`}
            >
              {isAnswer ? <Check className="size-4" /> : isWrong ? <X className="size-4" /> : "ABCD"[i]}
            </span>
            {option.text}
            {isAnswer && <span className="sr-only">(jawaban benar)</span>}
            {isWrong && <span className="sr-only">(pilihan Anda, belum tepat)</span>}
          </button>
        );
      })}
      <div aria-live="polite">
        {answered && (
          <Card tone="subtle" className="flex flex-col gap-1 p-4">
            <p className="type-body-strong">
              {correct ? "Benar." : `Belum tepat. Jawabannya: ${question.options[question.answer]?.text.toLowerCase()}.`}
            </p>
            <p className="type-body">{question.options[chosen]?.why ?? question.explanation}</p>
          </Card>
        )}
      </div>
      {result && "error" in result && <Notice tone="error">{result.error}</Notice>}
      <Button disabled={!answered || pending} onClick={proceed}>
        {pending ? "Menyimpan…" : last ? "Lihat hasil" : "Soal berikutnya"}
      </Button>
      {!answered && <p className="type-small text-text-secondary">Pilih satu jawaban untuk lanjut.</p>}
    </div>
  );
}
