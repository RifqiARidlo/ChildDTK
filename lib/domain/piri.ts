import { z } from "zod";
import type { PlatePartKey } from "@/lib/isi-piringku-parts";

/**
 * "Main Bareng Piri": game pendamping set P3 untuk anak 2–5 tahun bersama ibu (D-037, desain Mia).
 * Semua data hanya di perangkat, tanpa nama/wajah/foto anak (D-008). Fungsi di sini murni dan diuji.
 */

/** Batas main per hari (detik). WHO 2019: layar anak 2–4 tahun maks. 1 jam/hari; tim memilih 5 menit. */
export const DAILY_LIMIT_SEC = 5 * 60;
/** Paparan berulang 8–15 kali (konsep Rayhan/Mia): 8 = mulai kenal, 15 = sahabat. */
export const EXPOSURE_KNOWN = 8;
export const EXPOSURE_FRIEND = 15;

export const FOODS = [
  { key: "nasi", label: "Nasi", part: "pokok" },
  { key: "jagung", label: "Jagung", part: "pokok" },
  { key: "ikan", label: "Ikan", part: "lauk" },
  { key: "telur", label: "Telur", part: "lauk" },
  { key: "tempe", label: "Tempe", part: "lauk" },
  { key: "bayam", label: "Bayam", part: "sayur" },
  { key: "wortel", label: "Wortel", part: "sayur" },
  { key: "pisang", label: "Pisang", part: "buah" },
  { key: "jeruk", label: "Jeruk", part: "buah" },
] as const satisfies readonly { key: string; label: string; part: PlatePartKey }[];

export type FoodKey = (typeof FOODS)[number]["key"];

export const VEGGIES = [
  {
    key: "wortel",
    label: "Wortel",
    image: "tokoh-wortel",
    dengar: "Kriuk kriuk! Wortel bunyinya renyah.",
    cerita: "Wortel tumbuh di dalam tanah. Daunnya hijau di atas.",
    manfaat: "Wortel oranye karena kaya vitamin A, baik untuk mata.",
  },
  {
    key: "bayam",
    label: "Bayam",
    image: "bayam",
    dengar: "Sret sret! Daun bayam bergesekan.",
    cerita: "Bayam tumbuh cepat di kebun, yang dipetik daunnya.",
    manfaat: "Bayam hijau tua juga kaya vitamin A.",
  },
  {
    key: "pisang",
    label: "Pisang",
    image: "pisang",
    dengar: "Nyam! Pisang lembut dan manis.",
    cerita: "Pisang tumbuh bergerombol di pohon pisang.",
    manfaat: "Pisang buah lokal yang mudah didapat.",
  },
] as const;

export type VegKey = (typeof VEGGIES)[number]["key"];
export type VegAction = "dengar" | "cerita" | "manfaat";

export const MISSION = [
  { key: "ambil", label: "Ambil wortel asli dari dapur", hint: null },
  { key: "cium", label: "Cium aromanya", hint: null },
  { key: "pegang", label: "Pegang dan raba teksturnya", hint: null },
  { key: "taruh", label: "Taruh di piring Piri, bagian Sayur", hint: null },
  { key: "cicip", label: "Cicip potongan kecil bersama Ibu", hint: "Boleh tidak, tidak apa-apa" },
] as const;

export type MissionKey = (typeof MISSION)[number]["key"];

const foodKeys = FOODS.map((f) => f.key) as [FoodKey, ...FoodKey[]];
const vegKeys = VEGGIES.map((v) => v.key) as [VegKey, ...VegKey[]];
const missionKeys = MISSION.map((m) => m.key) as [MissionKey, ...MissionKey[]];

/** Bentuk data tersimpan; data rusak/lama diganti data baru, bukan dipercaya. */
export const stateSchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  secs: z.number().int().min(0).max(DAILY_LIMIT_SEC),
  placed: z.array(z.enum(foodKeys)).max(FOODS.length),
  exposure: z.record(z.enum(vegKeys), z.number().int().min(0).max(EXPOSURE_FRIEND)),
  mission: z.array(z.enum(missionKeys)).max(MISSION.length),
  stickers: z.array(z.string().max(40)).max(20),
  plates: z.number().int().min(0).max(10000),
});

export type PiriState = z.infer<typeof stateSchema>;

export function freshState(day: string): PiriState {
  return {
    day,
    secs: 0,
    placed: [],
    exposure: { wortel: 0, bayam: 0, pisang: 0 },
    mission: [],
    stickers: [],
    plates: 0,
  };
}

/** Hari baru: waktu, piring, dan misi diulang; hitungan kenalan sayur, stiker, dan jumlah piring tetap. */
export function forDay(state: PiriState, day: string): PiriState {
  if (state.day === day) return state;
  return { ...state, day, secs: 0, placed: [], mission: [] };
}

export function loadState(raw: string | null, day: string): PiriState {
  if (!raw) return freshState(day);
  try {
    const parsed = stateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? forDay(parsed.data, day) : freshState(day);
  } catch {
    return freshState(day);
  }
}

export const isLocked = (state: PiriState) => state.secs >= DAILY_LIMIT_SEC;

export function tick(state: PiriState, seconds = 1): PiriState {
  return { ...state, secs: Math.min(DAILY_LIMIT_SEC, state.secs + seconds) };
}

export const plateFull = (state: PiriState) => state.placed.length === FOODS.length;

/** Taruh makanan di bagian piring. Salah bagian = tidak ada nilai gagal, cukup "coba bagian lain". */
export function placeFood(state: PiriState, key: FoodKey, part: PlatePartKey): { state: PiriState; ok: boolean } {
  const food = FOODS.find((f) => f.key === key);
  if (!food || food.part !== part) return { state, ok: false };
  if (state.placed.includes(key)) return { state, ok: true };
  const placed = [...state.placed, key];
  const plates = placed.length === FOODS.length ? state.plates + 1 : state.plates;
  return { state: { ...state, placed, plates }, ok: true };
}

/** Satu ketukan di Kenalan Sayur = satu kali bertemu (maks. 15). Di 15, stiker "Sahabat <sayur>" terbuka. */
export function meetVeg(state: PiriState, veg: VegKey): PiriState {
  const count = Math.min(EXPOSURE_FRIEND, state.exposure[veg] + 1);
  const sticker = `sahabat-${veg}`;
  const stickers = count === EXPOSURE_FRIEND && !state.stickers.includes(sticker) ? [...state.stickers, sticker] : state.stickers;
  return { ...state, exposure: { ...state.exposure, [veg]: count }, stickers };
}

export function exposureLevel(count: number): "Baru kenal" | "Mulai kenal" | "Sahabat" {
  if (count >= EXPOSURE_FRIEND) return "Sahabat";
  if (count >= EXPOSURE_KNOWN) return "Mulai kenal";
  return "Baru kenal";
}

export function toggleMission(state: PiriState, key: MissionKey): PiriState {
  const mission = state.mission.includes(key) ? state.mission.filter((m) => m !== key) : [...state.mission, key];
  return { ...state, mission };
}

export const MAX_STARS = 2 + 1 + MISSION.length;

/** Bintang hari ini: piring penuh = 2, kenal wortel ≥ 8 kali = 1, tiap misi dicentang = 1. */
export function starsToday(state: PiriState): number {
  return (plateFull(state) ? 2 : 0) + (state.exposure.wortel >= EXPOSURE_KNOWN ? 1 : 0) + state.mission.length;
}

export function stickerShelf(state: PiriState) {
  return [
    {
      key: "sahabat-wortel",
      label: "Sahabat Wortel",
      image: "stiker-wortel",
      unlocked: state.exposure.wortel >= EXPOSURE_KNOWN || state.stickers.includes("sahabat-wortel"),
    },
    { key: "piring-penuh", label: "Piring Penuh", image: "nasi", unlocked: state.plates > 0 },
    { key: "jago-misi", label: "Jago Misi", image: "jeruk", unlocked: state.mission.length >= 3 },
    { key: "sahabat-bayam", label: "Sahabat Bayam", image: "bayam", unlocked: state.exposure.bayam >= EXPOSURE_FRIEND },
  ] as const;
}

/** Bagian piring di titik (x, y) relatif ke pusat, dalam pecahan putaran searah jarum jam dari atas. */
export function partAt(
  dx: number,
  dy: number,
  radius: number,
  parts: readonly { key: PlatePartKey; share: number }[],
): PlatePartKey | null {
  if (Math.hypot(dx, dy) > radius) return null;
  let turn = Math.atan2(dx, -dy) / (2 * Math.PI);
  if (turn < 0) turn += 1;
  let start = 0;
  for (const p of parts) {
    if (turn >= start && turn < start + p.share) return p.key;
    start += p.share;
  }
  return parts.at(-1)?.key ?? null;
}
