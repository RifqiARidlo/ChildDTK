"use client";

import {
  Archive,
  Baby,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CircleHelp,
  ClipboardList,
  FileSpreadsheet,
  NotebookPen,
  Ruler,
  Salad,
  Sprout,
  TriangleAlert,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GUIDE_OPEN_EVENT, GUIDES, guideStorageKey, type GuideIcon, type GuideKind } from "@/lib/guide";

const ICONS: Record<GuideIcon, typeof Sprout> = {
  sprout: Sprout,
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
  salad: Salad,
  archive: Archive,
};

const SEEN_EVENT = "sapatumbuh:panduan-dilihat";
const GAP = 12;
const PAD = 6;
const WAIT_MS = 1500;

function readSeen(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    // Penyimpanan diblokir (mode privat): jangan tampilkan otomatis terus-menerus.
    return true;
  }
}

function subscribeSeen(onChange: () => void) {
  window.addEventListener(SEEN_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SEEN_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Elemen `data-guide` pertama yang benar-benar tampil (bilah bawah HP dan bilah atas desktop sama-sama ada di DOM). */
function findTarget(name: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-guide="${name}"]`)) {
    if (el.getClientRects().length > 0) return el;
  }
  return null;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, Math.max(min, max)));

/** Menaruh sorotan di atas elemen dan kartu penjelasan di sampingnya (kanan, bawah, atas, atau kiri). */
function place(spot: HTMLElement, card: HTMLElement, el: HTMLElement | null) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  if (!el) {
    Object.assign(spot.style, { left: `${vw / 2}px`, top: `${vh / 2}px`, width: "0px", height: "0px", opacity: "0" });
    Object.assign(card.style, { left: `${(vw - cw) / 2}px`, top: `${(vh - ch) / 2}px` });
    return;
  }
  const r = el.getBoundingClientRect();
  Object.assign(spot.style, {
    left: `${r.left - PAD}px`,
    top: `${r.top - PAD}px`,
    width: `${r.width + PAD * 2}px`,
    height: `${r.height + PAD * 2}px`,
    opacity: "1",
  });
  const centerX = clamp(r.left + r.width / 2 - cw / 2, GAP, vw - cw - GAP);
  const sideY = clamp(r.top, GAP, vh - ch - GAP);
  let left: number;
  let top: number;
  if (r.right + PAD + GAP + cw <= vw - GAP && r.width < vw / 2) {
    left = r.right + PAD + GAP;
    top = sideY;
  } else if (r.bottom + PAD + GAP + ch <= vh - GAP) {
    left = centerX;
    top = r.bottom + PAD + GAP;
  } else if (r.top - PAD - GAP - ch >= GAP) {
    left = centerX;
    top = r.top - PAD - GAP - ch;
  } else if (r.left - PAD - GAP - cw >= GAP) {
    left = r.left - PAD - GAP - cw;
    top = sideY;
  } else {
    // Elemen setinggi layar: kartu menempel di bawah layar, menutup sebagian kecil elemen.
    left = centerX;
    top = vh - ch - GAP;
  }
  Object.assign(card.style, { left: `${left}px`, top: `${top}px` });
}

/**
 * Panduan bertahap dengan sorotan: berpindah ke halaman fitur, menyorot elemennya,
 * dan menjelaskannya di samping. Tampil otomatis sekali per akun per perangkat; buka lagi lewat GuideButton.
 */
export function GuideTour({ kind, userId }: { kind: GuideKind; userId: string }) {
  const steps = GUIDES[kind];
  const key = guideStorageKey(userId, kind);
  const router = useRouter();
  const pathname = usePathname();
  const seen = useSyncExternalStore(subscribeSeen, () => readSeen(key), () => true);
  const [manual, setManual] = useState(false);
  const [step, setStep] = useState(0);
  const spotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const open = manual || !seen;
  const current = steps[step]!;
  const last = step === steps.length - 1;

  const close = useCallback(() => {
    try {
      localStorage.setItem(key, new Date().toISOString());
    } catch {
      // Diabaikan: lihat readSeen.
    }
    window.dispatchEvent(new Event(SEEN_EVENT));
    setManual(false);
    setStep(0);
  }, [key]);

  const go = useCallback(
    (next: number) => {
      const target = steps[next];
      if (!target) return;
      setStep(next);
      if (target.page && !pathname.startsWith(target.page)) router.push(target.page);
    },
    [steps, pathname, router],
  );

  useEffect(() => {
    const reopen = () => {
      setStep(0);
      setManual(true);
    };
    window.addEventListener(GUIDE_OPEN_EVENT, reopen);
    return () => window.removeEventListener(GUIDE_OPEN_EVENT, reopen);
  }, []);

  // Posisi sorotan dan kartu diatur langsung lewat style (bukan state) supaya ringan saat scroll.
  useEffect(() => {
    const spot = spotRef.current;
    const card = cardRef.current;
    if (!open || !spot || !card) return;
    if (current.page && !pathname.startsWith(current.page)) return; // tunggu navigasi selesai
    let el: HTMLElement | null = null;
    let frame = 0;
    const started = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reposition = () => place(spot, card, el);
    const find = () => {
      el = current.target ? findTarget(current.target) : null;
      if (current.target && !el && performance.now() - started < WAIT_MS) {
        frame = requestAnimationFrame(find);
        return;
      }
      el?.scrollIntoView({ block: "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
      reposition();
      card.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
    };
    find();
    window.addEventListener("scroll", reposition, { passive: true, capture: true });
    window.addEventListener("resize", reposition);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", reposition, { capture: true });
      window.removeEventListener("resize", reposition);
    };
  }, [open, current, pathname]);

  // Esc menutup; Tab berputar di dalam kartu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !cardRef.current) return;
      const items = [...cardRef.current.querySelectorAll<HTMLElement>("button")];
      const first = items[0];
      const end = items.at(-1);
      if (!first || !end) return;
      const inside = cardRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        end.focus();
      } else if (!e.shiftKey && (document.activeElement === end || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;
  const Icon = ICONS[current.icon];

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="panduan-judul" className="fixed inset-0 z-50">
      <div ref={spotRef} aria-hidden className="pointer-events-none fixed rounded-md spotlight" />
      <div
        ref={cardRef}
        className="fixed flex w-[calc(100vw-1.5rem)] max-w-dialog flex-col gap-3 rounded-lg bg-bg-surface p-4 text-text-primary shadow-xl"
      >
        <div key={step} className="flex flex-col gap-3 animate-rise-in">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-subtle text-action-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <p className="flex-1 type-caption text-text-secondary">
              Langkah {step + 1} dari {steps.length}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Tutup panduan"
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-sm text-text-secondary hover:bg-bg-page"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="flex flex-col gap-1">
            <h2 id="panduan-judul" className="type-title">
              {current.title}
            </h2>
            <p className="type-body">{current.body}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {step === 0 ? (
            <button type="button" onClick={close} className="min-h-11 rounded-sm px-3 type-label text-text-secondary hover:bg-bg-page">
              Lewati
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="min-h-11 rounded-sm px-3 type-label text-action-primary hover:bg-bg-subtle"
            >
              Kembali
            </button>
          )}
          <span aria-hidden className="flex flex-1 items-center justify-center gap-1">
            {steps.map((s, i) => (
              <span
                key={s.title + i}
                className={`block h-1.5 rounded-full transition-all ${i === step ? "w-4 bg-action-primary" : i < step ? "w-1.5 bg-border-brand" : "w-1.5 bg-border-default"}`}
              />
            ))}
          </span>
          <button
            type="button"
            data-primary
            onClick={() => (last ? close() : go(step + 1))}
            className="min-h-11 rounded-sm bg-action-primary px-5 type-label text-text-on-primary hover:bg-action-primary-hover"
          >
            {last ? "Selesai" : "Lanjut"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Membuka panduan dari mana saja tanpa prop drilling. */
export function GuideButton({ className = "", unstyled = false }: { className?: string; unstyled?: boolean }) {
  return (
    <button
      type="button"
      data-guide="panduan"
      onClick={() => window.dispatchEvent(new Event(GUIDE_OPEN_EVENT))}
      className={
        unstyled
          ? className
          : `inline-flex min-h-11 items-center gap-2 rounded-full px-3 type-label text-action-primary hover:bg-bg-subtle ${className}`
      }
    >
      <CircleHelp aria-hidden className="size-5" />
      <span>Panduan</span>
    </button>
  );
}
