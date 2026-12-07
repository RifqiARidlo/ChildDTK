"use client";

import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  FileSpreadsheet,
  CircleHelp,
  House,
  Baby,
  NotebookPen,
  Ruler,
  Sprout,
  TriangleAlert,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GUIDE_OPEN_EVENT, GUIDES, guideStorageKey, type GuideIcon, type GuideKind } from "@/lib/guide";

const ICONS: Record<GuideIcon, typeof Sprout> = {
  sprout: Sprout,
  home: House,
  book: BookOpen,
  utensils: UtensilsCrossed,
  notebook: NotebookPen,
  chart: BarChart3,
  bell: Bell,
  baby: Baby,
  calendar: Calendar,
  ruler: Ruler,
  alert: TriangleAlert,
  users: Users,
  clipboard: ClipboardList,
  report: FileSpreadsheet,
  userCog: UserCog,
  help: CircleHelp,
};

/** Panduan bertahap. Tampil otomatis sekali per akun per perangkat; buka lagi lewat GuideButton. */
export function GuideTour({ kind, userId }: { kind: GuideKind; userId: string }) {
  const steps = GUIDES[kind];
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const key = guideStorageKey(userId, kind);

  const open = useCallback(() => {
    setStep(0);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const close = useCallback(() => {
    try {
      localStorage.setItem(key, new Date().toISOString());
    } catch {
      // Mode privat: panduan bisa muncul lagi, tidak apa-apa.
    }
    dialog.current?.close();
  }, [key]);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(key) !== null;
    } catch {
      seen = false;
    }
    // Langkah awal sudah 0 saat mount, jadi cukup tampilkan dialognya.
    if (!seen && !dialog.current?.open) dialog.current?.showModal();
    window.addEventListener(GUIDE_OPEN_EVENT, open);
    return () => window.removeEventListener(GUIDE_OPEN_EVENT, open);
  }, [key, open]);

  const current = steps[step]!;
  const Icon = ICONS[current.icon];
  const last = step === steps.length - 1;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="panduan-judul"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-dialog rounded-lg bg-bg-surface p-0 text-text-primary backdrop-dim"
    >
      <div key={step} className="flex flex-col gap-4 p-5 animate-rise-in">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex size-14 items-center justify-center rounded-md bg-bg-subtle text-action-primary">
            <Icon aria-hidden className="size-7" />
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup panduan"
            className="-mr-2 -mt-2 inline-flex size-12 items-center justify-center rounded-sm text-text-secondary hover:bg-bg-page"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="type-caption text-text-secondary">
            Panduan {step + 1} dari {steps.length}
          </p>
          <h2 id="panduan-judul" className="type-heading">
            {current.title}
          </h2>
          <p className="type-body">{current.body}</p>
        </div>
        {current.href && current.cta && (
          <Link href={current.href} onClick={close} className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
            {current.cta} →
          </Link>
        )}
        <div className="flex items-center justify-center gap-1" role="group" aria-label="Pilih langkah">
          {steps.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStep(i)}
              aria-label={`Langkah ${i + 1}: ${s.title}`}
              aria-current={i === step ? "step" : undefined}
              className="inline-flex size-6 items-center justify-center"
            >
              <span
                aria-hidden
                className={`block h-2 rounded-full transition-all ${i === step ? "w-5 bg-action-primary" : "w-2 bg-border-default"}`}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          {step === 0 ? (
            <button type="button" onClick={close} className="min-h-12 rounded-sm px-3 type-label text-text-secondary hover:bg-bg-page">
              Lewati
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="min-h-12 rounded-sm px-3 type-label text-action-primary hover:bg-bg-subtle"
            >
              Kembali
            </button>
          )}
          <button
            type="button"
            onClick={() => (last ? close() : setStep(step + 1))}
            className="min-h-12 rounded-sm bg-action-primary px-6 type-label text-text-on-primary hover:bg-action-primary-hover"
          >
            {last ? "Mulai" : "Lanjut"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Membuka panduan dari mana saja tanpa prop drilling. */
export function GuideButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(GUIDE_OPEN_EVENT))}
      className={`inline-flex min-h-12 items-center gap-2 rounded-sm px-3 type-label text-action-primary hover:bg-bg-subtle ${className}`}
    >
      <CircleHelp aria-hidden className="size-5" />
      Panduan
    </button>
  );
}
