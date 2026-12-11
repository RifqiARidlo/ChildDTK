"use client";

import { ArrowLeft, BookOpen, Check, Clock, Lock, Star, Utensils, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { today } from "@/lib/date";
import {
  DAILY_LIMIT_SEC,
  EXPOSURE_FRIEND,
  EXPOSURE_KNOWN,
  exposureLevel,
  finishPilih,
  FOODS,
  isLocked,
  loadState,
  MAX_STARS,
  meetVeg,
  MISSION,
  partAt,
  pilihDeck,
  placeFood,
  plateFull,
  roundFor,
  starsToday,
  stickerShelf,
  tick,
  toggleMission,
  VEGGIES,
  type FoodKey,
  type MissionKey,
  type PiriState,
  type PilihGroup,
  type VegAction,
  type VegKey,
} from "@/lib/domain/piri";
import { PLATE_PARTS, type PlatePartKey } from "@/lib/isi-piringku-parts";
import { PiriPlate, PLATE_R, plateCoords } from "./piri-plate";

/* ---------- Penyimpanan di perangkat (tanpa data pribadi, D-008) ---------- */

const KEY = "sapatumbuh:piri:v1";
const CHANGE = "sapatumbuh:piri";
let cache: { raw: string | null; day: string; state: PiriState } | null = null;

function readState(): PiriState {
  const raw = window.localStorage.getItem(KEY);
  const day = today();
  if (!cache || cache.raw !== raw || cache.day !== day) cache = { raw, day, state: loadState(raw, day) };
  return cache.state;
}
function writeState(update: (s: PiriState) => PiriState) {
  window.localStorage.setItem(KEY, JSON.stringify(update(readState())));
  window.dispatchEvent(new Event(CHANGE));
}
function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/* ---------- Suara: nada pendek + suara Piri (bahasa Indonesia bila tersedia) ---------- */

let audio: AudioContext | null = null;
function tone(freq: number, dur = 0.12, delay = 0) {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audio.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + dur);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + delay);
    o.stop(audio.currentTime + delay + dur);
  } catch {
    // Peramban tanpa Web Audio: game tetap jalan tanpa bunyi.
  }
}
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  u.rate = 0.95;
  u.pitch = 1.3;
  window.speechSynthesis.speak(u);
}

/* ---------- Tampilan ---------- */

type View = "home" | "plate" | "pilih" | "veg" | "mission" | "album" | "panel";

/** HP: satu kolom selebar layar HP. Desktop (lg): bidang 5xl dengan dua kolom. Latar bagian tetap penuh. */
const SHELL =
  "mx-auto flex w-full max-w-phone flex-1 flex-col gap-3 px-5 pt-4 pb-6 lg:max-w-5xl lg:gap-6 lg:px-8 lg:pt-8 lg:pb-10";
const COLS = "flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10";
const COL = "flex flex-col gap-3 lg:gap-4";
const img = (name: string) => `/piri/${name}.webp`;

/** Ukuran asli gambar (public/piri; ilustrasi tim Mia, sebagian versi HD 10 Des 2026) supaya proporsinya tidak berubah. */
const SIZE: Record<string, [number, number]> = {
  ayam: [237, 384],
  bayam: [322, 384],
  bintang: [384, 374],
  ikan: [384, 246],
  jagung: [279, 384],
  jeruk: [108, 116],
  kangkung: [294, 384],
  mangga: [331, 384],
  "menu-album": [108, 102],
  "menu-main": [384, 252],
  "menu-misi": [112, 96],
  "menu-sayur": [110, 112],
  nasi: [301, 384],
  "piri-bersorak": [175, 182],
  "piri-melambai": [384, 330],
  pisang: [114, 120],
  singkong: [323, 384],
  "stiker-wortel": [212, 246],
  tahu: [384, 316],
  telur: [369, 384],
  tempe: [384, 307],
  "tokoh-wortel": [240, 384],
  ubi: [384, 352],
  udang: [294, 384],
  wortel: [240, 384],
};

type PicProps = { name: string; alt: string } & Omit<ComponentProps<typeof Image>, "src" | "alt" | "width" | "height">;

function Pic({ name, alt, ...rest }: PicProps) {
  const [w, h] = SIZE[name] ?? [64, 64];
  return <Image src={img(name)} alt={alt} width={w} height={h} {...rest} />;
}

function Bubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`rounded-lg bg-bg-surface px-4 py-2.5 text-center type-body-strong shadow-card ${className}`}>
      {children}
    </p>
  );
}

function Cta({
  children,
  onClick,
  href,
  ghost = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  ghost?: boolean;
}) {
  const cls = `flex min-h-14 w-full items-center justify-center rounded-lg px-5 type-title transition active:translate-y-0.5 ${ghost ? "border-thick border-border-brand bg-bg-surface text-action-primary" : "bg-action-primary text-text-on-primary shadow-lift"}`;
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

export function PiriGame({ exitHref }: { exitHref: string }) {
  const state = useSyncExternalStore(subscribe, readState, () => null);
  const [view, setView] = useState<View>("home");
  const [sound, setSound] = useState(true);
  const [parent, setParent] = useState(false);
  const [gateTo, setGateTo] = useState<View | null>(null);
  const [message, setMessage] = useState("Ayo bantu Piri isi piring sehatnya! Seret makanan ke piring.");
  const [selected, setSelected] = useState<FoodKey | null>(null);
  const [shake, setShake] = useState(0);
  const [veg, setVeg] = useState<VegKey>("wortel");
  const [fact, setFact] = useState<string | null>(null);
  const [dance, setDance] = useState(0);
  const [pilihRound, setPilihRound] = useState(0);
  const [pilihAt, setPilihAt] = useState(0);
  const [pilihAnswer, setPilihAnswer] = useState<PilihGroup | null>(null);
  const [drag, setDrag] = useState<{
    key: FoodKey;
    x: number;
    y: number;
  } | null>(null);
  const viewRef = useRef<View>("home");
  const plateRef = useRef<SVGSVGElement>(null);
  const dragStart = useRef<{
    key: FoodKey;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  // Waktu main dihitung hanya saat tab terlihat dan bukan di Panel Orang Tua.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden || viewRef.current === "panel") return;
      writeState((s) => (isLocked(s) ? s : tick(s)));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!state) {
    return <p className="p-8 text-center type-body text-text-secondary">Memuat Piri…</p>;
  }

  const locked = isLocked(state);
  const shown: View | "lock" = locked && view !== "panel" ? "lock" : view;
  const say = (text: string) => sound && speak(text);
  const beep = (f: number, d?: number, t?: number) => sound && tone(f, d, t);
  const yay = () => {
    beep(660);
    beep(880, 0.12, 0.1);
    beep(1175, 0.2, 0.2);
  };

  const go = (next: View) => {
    beep(600, 0.05);
    setView(next);
    if (next === "home") say("Halo! Aku Piri. Yuk main!");
    if (next === "plate") say("Ayo bantu Piri isi piring sehatnya!");
    if (next === "pilih") {
      setPilihAt(0);
      setPilihAnswer(null);
      setPilihRound((n) => n + 1);
      say("Makanan ini untuk setiap hari, atau sesekali saja?");
    }
    if (next === "album") yay();
  };
  const gate = (next: View) => (parent ? go(next) : setGateTo(next));

  /* Piring */
  const drop = (key: FoodKey, part: PlatePartKey | null) => {
    if (!part) return;
    const food = FOODS.find((f) => f.key === key)!;
    const partLabel = PLATE_PARTS.find((p) => p.key === part)!.label;
    const result = placeFood(state, key, part);
    if (!result.ok) {
      beep(220, 0.2);
      setMessage(`Hmm, ${food.label} bukan ${partLabel}. Coba bagian lain, ya!`);
      setShake((n) => n + 1);
      return;
    }
    writeState(() => result.state);
    yay();
    const full = plateFull(result.state);
    setMessage(full ? "Piringnya lengkap! Kamu hebat!" : `Hore! ${food.label} masuk ${partLabel}.`);
    say(full ? "Piringnya lengkap! Kamu hebat!" : `Hore! ${food.label}!`);
    setSelected(null);
  };
  const partFromPoint = (clientX: number, clientY: number) => {
    const rect = plateRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const { dx, dy } = plateCoords(rect, clientX, clientY);
    return partAt(dx, dy, PLATE_R, PLATE_PARTS);
  };
  const onFoodDown = (key: FoodKey) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    dragStart.current = { key, x: e.clientX, y: e.clientY, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Sebagian peramban menolak capture untuk pointer tertentu; seret tetap jalan tanpa capture.
    }
  };
  const onFoodMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragStart.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
      d.moved = true;
      beep(520, 0.06);
    }
    if (d.moved) setDrag({ key: d.key, x: e.clientX, y: e.clientY });
  };
  const onFoodUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragStart.current;
    dragStart.current = null;
    setDrag(null);
    if (!d) return;
    if (d.moved) {
      drop(d.key, partFromPoint(e.clientX, e.clientY));
      return;
    }
    // Ketuk tanpa seret: pilih dulu, lalu ketuk bagian piring (alternatif tanpa seret).
    const next = selected === d.key ? null : d.key;
    setSelected(next);
    if (next) setMessage(`${FOODS.find((f) => f.key === next)!.label}! Sekarang ketuk bagian piringnya.`);
  };

  /* Kenalan sayur */
  const vegInfo = VEGGIES.find((v) => v.key === veg)!;
  const act = (action: VegAction) => {
    const next = meetVeg(state, veg);
    writeState(() => next);
    const done = next.exposure[veg] === EXPOSURE_FRIEND;
    const text = done ? `Hore! ${vegInfo.label} sudah jadi sahabatmu.` : vegInfo[action];
    setFact(text);
    say(text);
    beep(740, 0.1);
    if (done && !state.stickers.includes(`sahabat-${veg}`)) yay();
    setDance((n) => n + 1);
  };

  const round = roundFor(state.day);
  const roundFoods = FOODS.filter((f) => round.includes(f.key));
  const plateFoods = Object.fromEntries(
    PLATE_PARTS.map((p) => [p.key, roundFoods.filter((f) => f.part === p.key && state.placed.includes(f.key)).map((f) => f.key)]),
  ) as Record<PlatePartKey, FoodKey[]>;
  const placedToday = roundFoods.filter((f) => state.placed.includes(f.key)).length;

  /* Pilih makanan */
  const deck = pilihDeck(`${state.day}:${pilihRound}`);
  const card = deck[pilihAt];
  const pilihDone = pilihAt >= deck.length;
  const answer = (choice: PilihGroup) => {
    if (!card || pilihAnswer) return;
    setPilihAnswer(choice);
    if (choice === card.group) {
      yay();
      say(`Betul! ${card.why}`);
    } else {
      beep(330, 0.15);
      say(card.why);
    }
  };
  const nextCard = () => {
    const next = pilihAt + 1;
    setPilihAnswer(null);
    setPilihAt(next);
    if (next >= deck.length) {
      writeState(finishPilih);
      yay();
      say("Hebat! Kamu jago memilih makanan.");
    }
  };

  const mins = Math.floor(state.secs / 60);
  const secs = String(state.secs % 60).padStart(2, "0");
  const stars = starsToday(state);

  const header = (title: string) => (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => go("home")}
        aria-label="Kembali ke beranda Piri"
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-bg-surface shadow-card"
      >
        <ArrowLeft aria-hidden className="size-6" />
      </button>
      <h1 className="flex-1 type-heading">{title}</h1>
      <SoundToggle sound={sound} setSound={setSound} />
    </div>
  );

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-bg-page">
      {shown === "home" && (
        <section aria-label="Beranda Piri" className="flex flex-1 flex-col bg-bg-sea">
          <div className={SHELL}>
            <div className="flex items-center gap-2">
              <Link
                href={exitHref}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-bg-surface px-4 type-label shadow-card"
              >
                <ArrowLeft aria-hidden className="size-4" />
                Keluar
              </Link>
              <span className="flex-1" />
              <SoundToggle sound={sound} setSound={setSound} />
              <button
                type="button"
                onClick={() => gate("panel")}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-bg-surface px-4 type-label shadow-card"
              >
                <Lock aria-hidden className="size-4" />
                Orang Tua
              </button>
            </div>
            <h1 className="sr-only">Main Bareng Piri</h1>
            <div className={`${COLS} lg:flex-1 lg:content-center lg:items-center`}>
              <div className={COL}>
                <div className="flex justify-center">
                  <Pic
                    name={"piri-melambai"}
                    alt="Piri, piring yang melambai"
                    priority
                    className="animate-bob lg:h-80 lg:w-auto"
                  />
                </div>
                <Bubble className="type-heading lg:type-display">Halo, mari bermain!</Bubble>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:gap-5">
                {(
                  [
                    ["plate", "Petualangan Isi Piringku", "menu-main", "bg-plate-buah"],
                    ["veg", "Kenalan Sayur & Buah", "menu-sayur", "bg-bg-olive"],
                    ["mission", "Misi Dapur Ibu", "menu-misi", "bg-bg-warm"],
                    ["album", "Album Stiker & Hadiah", "menu-album", "bg-bg-plum"],
                    ["pilih", "Pilih Makanan", "mangga", "bg-bg-subtle"],
                  ] as const
                ).map(([to, label, icon, tone]) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => go(to)}
                    className={`${to === "pilih" ? "col-span-2 flex-row! min-h-24! lg:min-h-32!" : ""} flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border-thick border-bg-surface p-3 text-center type-title shadow-card transition hover:-translate-y-0.5 hover:shadow-lift lg:min-h-48 lg:type-heading ${tone}`}
                  >
                    <Pic name={icon} alt="" className="h-14 w-auto lg:h-20" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {shown === "plate" && (
        <section aria-label="Game Isi Piringku" className="flex flex-1 flex-col bg-plate-buah">
          <div className={SHELL}>
            {header("Isi Piringku")}
            <div className={COLS}>
              <div className={COL}>
                <Bubble className="type-body">{message}</Bubble>
                <div key={shake} className={shake ? "animate-shake" : ""}>
                  <PiriPlate
                    svgRef={plateRef}
                    foods={plateFoods}
                    onPartClick={selected ? (part) => drop(selected, part) : undefined}
                    className="mx-auto w-full max-w-80 touch-none lg:max-w-lg"
                  />
                </div>
              </div>
              <div className={`${COL} lg:pt-16`}>
                <div className="flex flex-col gap-1.5 rounded-md bg-bg-surface px-3 py-2">
                  <span className="type-label">
                    {placedToday}/{roundFoods.length} makanan
                  </span>
                  <div className="grid grid-cols-9 gap-1" aria-hidden>
                    {roundFoods.map((f, i) => (
                      <span
                        key={f.key}
                        className={`h-2 rounded-full ${i < placedToday ? "bg-action-primary" : "bg-border-default"}`}
                      />
                    ))}
                  </div>
                </div>
                {plateFull(state) ? (
                  <Cta onClick={() => go("veg")}>Lanjut kenalan sayur</Cta>
                ) : (
                  <div className="grid grid-cols-5 gap-1.5 rounded-lg bg-bg-surface p-2 lg:grid-cols-3 lg:gap-3 lg:p-4">
                    {roundFoods.map((f) => {
                      const gone = state.placed.includes(f.key);
                      return (
                        <button
                          key={f.key}
                          type="button"
                          disabled={gone}
                          aria-pressed={selected === f.key}
                          aria-label={f.label}
                          onPointerDown={onFoodDown(f.key)}
                          onPointerMove={onFoodMove}
                          onPointerUp={onFoodUp}
                          className={`flex min-h-16 touch-none flex-col items-center justify-center rounded-md type-caption lg:min-h-24 lg:type-label ${gone ? "invisible" : ""} ${selected === f.key ? "bg-bg-subtle ring-2 ring-action-primary" : ""}`}
                        >
                          <Pic name={f.key} alt="" className="pointer-events-none h-10 w-auto lg:h-14" />
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {shown === "pilih" && (
        <section aria-label="Game pilih makanan" className="flex flex-1 flex-col bg-bg-subtle">
          <div className={SHELL}>
            {header("Pilih Makanan")}
            {pilihDone || !card ? (
              <div className={`${COLS} lg:items-center`}>
                <div className={COL}>
                  <p className="text-center type-display text-accent-olive lg:type-hero">Kamu jago memilih!</p>
                  <div className="flex items-end justify-center">
                    <Pic name={"piri-bersorak"} alt="Piri bersorak" className="h-40 w-auto animate-bob lg:h-72" />
                    <Pic name={"bintang"} alt="" className="-ml-4 mb-12 h-20 w-auto animate-spin-in lg:mb-24 lg:h-32" />
                  </div>
                </div>
                <div className={COL}>
                  <Bubble className="type-body">Stiker &ldquo;Jago Memilih&rdquo; masuk album.</Bubble>
                  <Cta onClick={() => go("pilih")}>Main lagi</Cta>
                  <Cta ghost onClick={() => go("album")}>
                    Lihat album stiker
                  </Cta>
                </div>
              </div>
            ) : (
              <div className={COLS}>
                <div className={COL}>
                  <Bubble className="type-body">
                    {pilihAnswer
                      ? `${pilihAnswer === card.group ? "Betul! " : ""}${card.why}`
                      : "Makanan ini untuk setiap hari, atau sesekali saja?"}
                  </Bubble>
                  <figure
                    key={card.key}
                    className="mx-auto flex w-full max-w-72 animate-pop flex-col items-center gap-2 rounded-xl bg-bg-surface p-4 shadow-lift lg:max-w-sm"
                  >
                    <Image
                      src={`/piri/pilih/${card.key}.webp`}
                      alt={card.label}
                      width={320}
                      height={320}
                      className="aspect-square w-full rounded-lg object-contain"
                    />
                    <figcaption className="type-heading">{card.label}</figcaption>
                  </figure>
                </div>
                <div className={`${COL} lg:pt-16`}>
                  <div className="grid grid-cols-9 gap-1" aria-label={`Kartu ${pilihAt + 1} dari ${deck.length}`}>
                    {deck.map((c, i) => (
                      <span
                        key={c.key}
                        aria-hidden
                        className={`h-2 rounded-full ${i < pilihAt ? "bg-action-primary" : i === pilihAt ? "bg-accent-highlight" : "bg-border-default"}`}
                      />
                    ))}
                  </div>
                  {pilihAnswer ? (
                    <>
                      <p
                        className={`flex items-center justify-center gap-2 rounded-lg p-3 type-title ${card.group === "harian" ? "bg-status-normal-bg text-status-normal-fg" : "bg-bg-warm text-text-primary"}`}
                      >
                        {card.group === "harian" ? (
                          <Utensils aria-hidden className="size-6" />
                        ) : (
                          <Clock aria-hidden className="size-6" />
                        )}
                        {card.label}: {card.group === "harian" ? "boleh setiap hari" : "sesekali saja"}
                      </p>
                      <Cta onClick={nextCard}>{pilihAt + 1 < deck.length ? "Lanjut" : "Selesai"}</Cta>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => answer("harian")}
                        className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border-thick border-bg-surface bg-plate-sayur p-3 text-center type-title shadow-card transition active:translate-y-0.5 lg:min-h-40"
                      >
                        <Utensils aria-hidden className="size-9" />
                        Setiap hari
                      </button>
                      <button
                        type="button"
                        onClick={() => answer("sesekali")}
                        className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border-thick border-bg-surface bg-bg-warm p-3 text-center type-title shadow-card transition active:translate-y-0.5 lg:min-h-40"
                      >
                        <Clock aria-hidden className="size-9" />
                        Sesekali saja
                      </button>
                    </div>
                  )}
                  <p className="rounded-lg bg-bg-surface p-3 type-small text-text-secondary">
                    <span className="type-body-strong text-text-primary">Untuk Ibu: </span>
                    &ldquo;Sesekali saja&rdquo; bukan berarti makanan jahat. Pangan manis, asin, berlemak, olahan, dan
                    minuman manis sebaiknya dibatasi; kopi bukan minuman anak.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {shown === "veg" && (
        <section aria-label="Kenalan sayur dan buah" className="flex flex-1 flex-col bg-bg-olive">
          <div className={SHELL}>
            {header("Kenalan Sayur")}
            <div className={COLS}>
              <div className={COL}>
                <div className="flex gap-2" role="group" aria-label="Pilih sayur atau buah">
                  {VEGGIES.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      aria-pressed={veg === v.key}
                      onClick={() => {
                        setVeg(v.key);
                        setFact(null);
                      }}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 type-label ${veg === v.key ? "bg-action-primary text-text-on-primary" : "bg-bg-surface"}`}
                    >
                      <Pic name={v.key} alt="" className="h-5 w-auto" />
                      {v.label}
                    </button>
                  ))}
                </div>
                <div className="grid h-56 place-items-center rounded-lg bg-bg-surface lg:h-96">
                  <Pic
                    key={`${veg}-${dance}`}
                    name={vegInfo.image}
                    alt={vegInfo.label}
                    className={`max-h-48 w-auto lg:max-h-80 ${dance ? "animate-dance" : ""}`}
                  />
                </div>
              </div>
              <div className={`${COL} lg:pt-14`}>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["dengar", "Dengar suara", Volume2],
                      ["cerita", "Cerita", BookOpen],
                      ["manfaat", "Manfaat", Star],
                    ] as const
                  ).map(([a, label, Icon]) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => act(a)}
                      className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-md bg-bg-surface type-label shadow-card transition hover:-translate-y-0.5 lg:min-h-28"
                    >
                      <Icon aria-hidden className="size-7 text-action-primary" />
                      {label}
                    </button>
                  ))}
                </div>
                <p role="status" className="min-h-11 rounded-md bg-bg-surface px-3 py-2 type-body-strong">
                  {fact ?? `Halo, aku ${vegInfo.label}! Ketuk tombol untuk kenalan.`}
                </p>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between type-label">
                    <span>{exposureLevel(state.exposure[veg])}</span>
                    <span>
                      {state.exposure[veg]} dari {EXPOSURE_FRIEND} kali bertemu
                    </span>
                  </div>
                  <div className="grid grid-cols-15 gap-0.5" aria-hidden>
                    {Array.from({ length: EXPOSURE_FRIEND }, (_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 rounded-full ${i < state.exposure[veg] ? "bg-accent-plum" : "bg-bg-surface"}`}
                      />
                    ))}
                  </div>
                </div>
                <Cta onClick={() => go("mission")}>Lanjut ke Misi</Cta>
              </div>
            </div>
          </div>
        </section>
      )}

      {shown === "mission" && (
        <section aria-label="Misi dapur bareng Ibu" className="flex flex-1 flex-col bg-bg-warm">
          <div className={SHELL}>
            {header("Misi Wortel Hari Ini")}
            <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10">
              <ul className="flex flex-col gap-2 lg:gap-3">
                {MISSION.map((m) => {
                  const done = state.mission.includes(m.key);
                  return (
                    <li key={m.key}>
                      <button
                        type="button"
                        aria-pressed={done}
                        onClick={() => (parent ? toggle(m.key) : setGateTo("mission"))}
                        className="flex min-h-14 w-full items-center gap-3 rounded-md bg-bg-surface px-3 py-2 text-left shadow-card"
                      >
                        <span
                          aria-hidden
                          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-sm border-thick ${done ? "border-action-primary bg-action-primary text-text-on-primary" : "border-border-strong"}`}
                        >
                          {done && <Check className="size-4" />}
                        </span>
                        <span className="flex-1">
                          <span className="block type-body-strong">{m.label}</span>
                          {m.hint && <span className="block type-small text-text-secondary">{m.hint}</span>}
                        </span>
                        {m.key === "ambil" && <Pic name={"wortel"} alt="" className="h-8 w-auto" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className={COL}>
                {!parent && <p className="type-small text-text-secondary">Misi dicentang oleh Ibu atau Ayah.</p>}
                <p className="rounded-md bg-bg-surface p-3 type-small">
                  <span className="type-body-strong">Untuk Ibu: </span>jangan dipaksa. Anak sering perlu 8–15 kali
                  bertemu makanan baru sebelum mau mencicip.
                </p>
                <Cta onClick={() => go("album")}>Selesai misi, dapat bintang</Cta>
              </div>
            </div>
          </div>
        </section>
      )}

      {shown === "album" && (
        <section aria-label="Album stiker" className="flex flex-1 flex-col bg-bg-warm">
          <div className={SHELL}>
            {header("Album Stiker")}
            <div className={`${COLS} lg:items-center`}>
              <div className={COL}>
                <p className="text-center type-display text-accent-olive lg:type-hero">Hebat sekali!</p>
                <div className="flex items-end justify-center">
                  <Pic name={"piri-bersorak"} alt="Piri bersorak" className="h-40 w-auto animate-bob lg:h-72" />
                  <Pic
                    name={"stiker-wortel"}
                    alt=""
                    className="-ml-4 mb-12 h-24 w-auto animate-spin-in lg:mb-24 lg:h-36"
                  />
                </div>
              </div>
              <div className={COL}>
                <div className="flex flex-col items-center gap-1 rounded-lg bg-bg-surface p-3 shadow-card lg:p-5">
                  <p className="type-title">Bintang hari ini</p>
                  <p className="flex gap-1" aria-label={`${stars} dari ${MAX_STARS} bintang`}>
                    {Array.from({ length: MAX_STARS }, (_, i) => (
                      <Star
                        key={i}
                        aria-hidden
                        className={`size-7 ${i < stars ? "fill-accent-highlight text-accent-highlight animate-pop" : "text-border-default"}`}
                      />
                    ))}
                  </p>
                  <p className="type-small text-text-secondary">
                    Piring {plateFull(state) ? "penuh ✓" : "belum penuh"} · Kenal wortel {state.exposure.wortel}× · Misi{" "}
                    {state.mission.length}/{MISSION.length}
                  </p>
                </div>
                <ul className="grid grid-cols-4 gap-2 rounded-lg bg-bg-olive p-2">
                  {stickerShelf(state).map((s) => (
                    <li
                      key={s.key}
                      className="flex aspect-square flex-col items-center justify-center rounded-md bg-bg-surface p-1 text-center type-caption"
                    >
                      {s.unlocked ? (
                        <Pic name={s.image} alt={s.label} className="max-h-full w-auto" />
                      ) : (
                        <>
                          <Lock aria-hidden className="size-5 text-text-secondary" />
                          <span>{s.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                <Cta onClick={() => writeState((s) => ({ ...s, secs: DAILY_LIMIT_SEC }))}>Main lagi besok</Cta>
                <Cta ghost onClick={() => gate("panel")}>
                  Catat makan anak (untuk Ibu)
                </Cta>
              </div>
            </div>
          </div>
        </section>
      )}

      {shown === "panel" && (
        <section aria-label="Panel orang tua" className="flex flex-1 flex-col">
          <div className={SHELL}>
            {header("Panel Orang Tua")}
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
              <div className="flex flex-col gap-2 rounded-lg border border-border-default bg-bg-surface p-4">
                <div className="flex justify-between">
                  <span className="type-body-strong">Waktu main hari ini</span>
                  <span className="type-body-strong text-text-brand">
                    {mins}:{secs} dari {DAILY_LIMIT_SEC / 60}:00
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-bg-subtle">
                  <div
                    className="h-full rounded-full bg-action-primary"
                    style={{
                      width: `${(state.secs / DAILY_LIMIT_SEC) * 100}%`,
                    }}
                  />
                </div>
                <span className="type-caption text-text-secondary">
                  Batas 5 menit per hari. WHO: layar anak 2–4 tahun maks. 1 jam/hari.
                </span>
              </div>
              <div className="flex flex-col gap-2 rounded-lg border border-border-default bg-bg-surface p-4">
                <span className="type-body-strong">
                  Kenalan sayur (target {EXPOSURE_KNOWN}–{EXPOSURE_FRIEND} kali)
                </span>
                {VEGGIES.map((v) => (
                  <div key={v.key} className="grid grid-cols-[4.5rem_minmax(0,1fr)_3rem] items-center gap-2 type-small">
                    <span>{v.label}</span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className="h-full rounded-full bg-accent-plum"
                        style={{
                          width: `${(state.exposure[v.key] / EXPOSURE_FRIEND) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-right">
                      {state.exposure[v.key]}/{EXPOSURE_FRIEND}
                    </span>
                  </div>
                ))}
                <span className="type-caption text-text-secondary">
                  Hitungan ini = berapa kali anak bertemu sayur di game dan misi, bukan jumlah yang dimakan.
                </span>
              </div>
              <div className="flex flex-col gap-1.5 rounded-lg border border-border-default bg-bg-surface p-4">
                <span className="type-body-strong">Jurnal hari ini</span>
                {(
                  [
                    ["Piring penuh", plateFull(state)],
                    [`Kenal wortel ≥ ${EXPOSURE_KNOWN} kali`, state.exposure.wortel >= EXPOSURE_KNOWN],
                    ["Misi dapur dicentang Ibu", state.mission.length > 0],
                  ] as const
                ).map(([label, ok]) => (
                  <span key={label} className="flex items-center gap-2 type-small">
                    <span
                      aria-hidden
                      className={`inline-flex size-5 items-center justify-center rounded-sm ${ok ? "bg-status-normal-fg text-text-on-primary" : "bg-border-default"}`}
                    >
                      {ok && <Check className="size-3.5" />}
                    </span>
                    {label}
                    <span className="sr-only">{ok ? "(sudah)" : "(belum)"}</span>
                  </span>
                ))}
              </div>
              <p className="rounded-lg bg-bg-subtle p-4 type-small">
                <span className="type-body-strong text-text-brand">Tips: </span>
                Kalau anak menolak, jangan dipaksa. Tawarkan lagi di hari lain dengan bentuk berbeda.{" "}
                <span className="text-text-secondary">Permenkes 41/2014 hlm. 61–62</span>
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:mx-auto lg:w-full lg:max-w-md">
              <Cta href="/ibu/catat">Lanjut ke Catat Makan</Cta>
              <Link
                href={exitHref}
                className="inline-flex min-h-11 items-center justify-center type-body-strong text-text-brand"
              >
                Keluar ke SapaTumbuh
              </Link>
              <p className="text-center type-caption text-text-secondary">
                Edukasi umum, bukan diagnosis. Konten draf: belum ditinjau tim dan ahli gizi. Data hanya tersimpan di
                perangkat ini.
              </p>
            </div>
          </div>
        </section>
      )}

      {shown === "lock" && (
        <section
          aria-label="Sampai besok"
          className="flex flex-1 flex-col items-center justify-center gap-4 bg-hero px-6 text-center text-text-on-primary"
        >
          <p aria-hidden className="type-display text-accent-highlight animate-bob">
            z z z
          </p>
          <Pic name={"piri-melambai"} alt="Piri tidur" className="-rotate-12 opacity-90 lg:h-72 lg:w-auto" />
          <h1 className="type-display">Piri tidur dulu, ya</h1>
          <p className="max-w-64 type-body text-text-on-hero">Waktu main hari ini sudah habis. Main lagi besok!</p>
          <button
            type="button"
            onClick={() => gate("panel")}
            className="min-h-12 rounded-lg bg-bg-surface px-6 type-title text-action-primary"
          >
            Untuk Ibu
          </button>
        </section>
      )}

      {drag && (
        <Pic
          name={drag.key}
          alt=""
          aria-hidden
          className="pointer-events-none fixed z-50 h-14 w-auto -translate-x-1/2 -translate-y-1/2 scale-110 drop-shadow-lg"
          style={{ left: drag.x, top: drag.y }}
        />
      )}

      {gateTo && (
        <ParentGate
          onCancel={() => setGateTo(null)}
          onPass={() => {
            setParent(true);
            const to = gateTo;
            setGateTo(null);
            beep(880, 0.15);
            go(to);
          }}
        />
      )}
    </div>
  );

  function toggle(key: MissionKey) {
    const next = toggleMission(state!, key);
    writeState(() => next);
    if (next.mission.includes(key)) yay();
  }
}

function SoundToggle({ sound, setSound }: { sound: boolean; setSound: (v: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={sound}
      aria-label={sound ? "Matikan suara" : "Nyalakan suara"}
      onClick={() => {
        if (sound && "speechSynthesis" in window) window.speechSynthesis.cancel();
        setSound(!sound);
      }}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-bg-surface shadow-card"
    >
      {sound ? <Volume2 aria-hidden className="size-6" /> : <VolumeX aria-hidden className="size-6" />}
    </button>
  );
}

/** Gerbang orang tua: tahan tombol 2 detik (anak 2–5 tahun belum bisa membaca instruksinya). */
function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);
  const held = useRef(0);
  const start = () => {
    if (timer.current !== null) return;
    timer.current = window.setInterval(() => {
      held.current += 5;
      setProgress(held.current);
      if (held.current >= 100) {
        if (timer.current !== null) window.clearInterval(timer.current);
        timer.current = null;
        onPass();
      }
    }, 100);
  };
  const stop = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    if (held.current < 100) {
      held.current = 0;
      setProgress(0);
    }
  };
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearInterval(timer.current);
    },
    [],
  );
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gerbang-judul"
      className="fixed inset-0 z-40 grid place-items-center bg-text-primary/55 p-6"
    >
      <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-bg-surface p-5 text-center">
        <h2 id="gerbang-judul" className="type-heading">
          Khusus Ibu atau Ayah
        </h2>
        <p className="type-small text-text-secondary">Tahan tombol 2 detik untuk lanjut.</p>
        <button
          type="button"
          autoFocus
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={stop}
          className="relative min-h-14 overflow-hidden rounded-lg bg-bg-subtle type-title text-action-primary"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 bg-accent-highlight/40"
            style={{ width: `${progress}%` }}
          />
          <span className="relative">Tahan di sini</span>
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 type-body-strong text-text-brand">
          Batal
        </button>
      </div>
    </div>
  );
}
