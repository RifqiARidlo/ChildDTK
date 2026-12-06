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
      <div className="lg:hidden">
        <StepDots total={cards.length} current={index} />
      </div>
      <div aria-live="polite">
        <Card className="flex flex-col gap-3 p-5 lg:gap-4 lg:p-7">
          <div className="flex items-center justify-between gap-3">
            <p className="type-caption text-action-primary">
              KARTU {index + 1} DARI {cards.length}
              {card.table && " · TABEL PER USIA"}
            </p>
            <div className="max-lg:hidden">
              <StepDots total={cards.length} current={index} />
            </div>
          </div>
          <h2 className="type-heading lg:type-heading-lg">{card.title}</h2>
          <p className="type-body">{card.body}</p>
          {card.table && (
            <>
              <ul className="flex flex-col gap-2 sm:hidden">
                {card.table.rows.map((r) => {
                  const active = r === personal;
                  return (
                    <li
                      key={r.cells[0]}
                      className={`rounded-md p-3 ${active ? "border-thick border-border-brand bg-bg-subtle" : "border border-border-default"}`}
                    >
                      <p className="type-body-strong">
                        {r.cells[0]}
                        {active && <span className="type-caption text-action-primary"> · usia anak Anda</span>}
                      </p>
                      <dl className="mt-1 flex flex-col gap-1">
                        {r.cells.slice(1).map((cell, i) => (
                          <div key={i}>
                            <dt className="type-caption text-text-secondary">{card.table?.columns[i + 1]}</dt>
                            <dd className="type-small">{cell}</dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  );
                })}
              </ul>
              <div className="relative overflow-hidden rounded-md border border-border-default max-sm:hidden">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-bg-page type-label text-text-secondary">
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
                        <tr
                          key={r.cells[0]}
                          className={`border-t border-border-default ${active ? "bg-bg-subtle type-label" : "type-small"}`}
                        >
                          {r.cells.map((cell, i) => (
                            <td key={i} className="px-3 py-3 align-top">
                              {cell}
                              {active && i === 0 && (
                                <span className="block type-caption text-action-primary">usia anak Anda</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {personal && (
            <p className="rounded-md bg-bg-subtle p-3 type-body">
              <span className="type-body-strong">Anak Anda {months} bulan:</span> {personal.personal}
            </p>
          )}
          <p className="rounded-sm bg-bg-page p-3 type-caption text-text-secondary">Sumber: {card.source}</p>
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:flex lg:justify-start">
        <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)} className="lg:min-w-40">
          Kembali
        </Button>
        {last ? (
          <ButtonLink href={`/ibu/belajar/${slug}/kuis`} className="lg:min-w-40">
            Mulai kuis
          </ButtonLink>
        ) : (
          <Button onClick={() => setIndex(index + 1)} className="lg:min-w-40">
            Lanjut
          </Button>
        )}
      </div>
    </div>
  );
}
