"use client";

import { useState, type TouchEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StepDots } from "@/components/ui/progress-bar";
import type { Lesson } from "@/lib/content-schema";

const SWIPE_PX = 50;

export function LessonCards({ slug, cards, months }: { slug: string; cards: Lesson["cards"]; months: number | null }) {
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const card = cards[index];
  if (!card) return null;
  const last = index === cards.length - 1;
  const inRange = ([min, max]: [number, number]) => months !== null && months >= min && months <= max;
  const personal = card.table?.rows.find((r) => inRange(r.ageMonths));

  const onTouchEnd = (e: TouchEvent) => {
    const delta = (e.changedTouches[0]?.clientX ?? 0) - (touchX ?? 0);
    if (touchX !== null && delta < -SWIPE_PX && !last) setIndex(index + 1);
    if (touchX !== null && delta > SWIPE_PX && index > 0) setIndex(index - 1);
    setTouchX(null);
  };

  return (
    <div
      className="flex flex-col gap-4"
      onTouchStart={(e) => setTouchX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={onTouchEnd}
    >
      <StepDots total={cards.length} current={index} />
      <div aria-live="polite">
        <Card className="flex flex-col gap-3 p-5">
          <p className="type-caption text-text-brand">
            KARTU {index + 1} DARI {cards.length}
            {card.table && " · TABEL PER USIA"}
          </p>
          <h1 className="type-heading">{card.title}</h1>
          <p className="type-body">{card.body}</p>
          {card.table && (
            <div className="overflow-hidden rounded-md border border-border-default">
              <table className="w-full border-collapse text-left">
                <thead className="bg-bg-page type-label">
                  <tr>
                    {card.table.columns.map((c) => (
                      <th key={c} scope="col" className="px-3 py-2.5 font-semibold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {card.table.rows.map((r) => {
                    const active = r === personal;
                    return (
                      <tr key={r.cells[0]} className={active ? "bg-bg-subtle type-label" : "type-small"}>
                        {r.cells.map((cell, i) => (
                          <td key={i} className="px-3 py-2.5 align-top">
                            {cell}
                            {active && i === 0 && <span className="sr-only"> (usia anak Anda)</span>}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {personal && (
            <p className="rounded-md bg-bg-subtle p-3 type-body">
              Anak Anda {months} bulan: {personal.personal}
            </p>
          )}
          <p className="rounded-sm bg-bg-page p-3 type-caption text-text-secondary">Sumber: {card.source}</p>
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Kembali
        </Button>
        {last ? (
          <ButtonLink href={`/ibu/belajar/${slug}/kuis`}>Mulai kuis</ButtonLink>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>Lanjut</Button>
        )}
      </div>
    </div>
  );
}
