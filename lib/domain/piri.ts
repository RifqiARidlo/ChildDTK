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

/** Semua makanan lokal yang bisa muncul di piring (gambar di public/piri/<key>.webp). */
export const FOODS = [
  { key: "nasi", label: "Nasi", part: "pokok" },
  { key: "jagung", label: "Jagung", part: "pokok" },
  { key: "singkong", label: "Singkong", part: "pokok" },
  { key: "ubi", label: "Ubi", part: "pokok" },
  { key: "ikan", label: "Ikan", part: "lauk" },
  { key: "telur", label: "Telur", part: "lauk" },
  { key: "tempe", label: "Tempe", part: "lauk" },
  { key: "tahu", label: "Tahu", part: "lauk" },
  { key: "ayam", label: "Ayam", part: "lauk" },
  { key: "udang", label: "Udang", part: "lauk" },
  { key: "bayam", label: "Bayam", part: "sayur" },
  { key: "wortel", label: "Wortel", part: "sayur" },
  { key: "kangkung", label: "Kangkung", part: "sayur" },
  { key: "pisang", label: "Pisang", part: "buah" },
  { key: "jeruk", label: "Jeruk", part: "buah" },
  { key: "mangga", label: "Mangga", part: "buah" },
] as const satisfies readonly { key: string; label: string; part: PlatePartKey }[];

export type FoodKey = (typeof FOODS)[number]["key"];
export type Food = (typeof FOODS)[number];

/** Jumlah makanan per bagian dalam satu piring; sama dengan tata letak gambar di piring (9 makanan). */
export const ROUND_SHAPE: Record<PlatePartKey, number> = { pokok: 2, sayur: 2, lauk: 3, buah: 2 };

/** Piring baku (prototipe Mia), dipakai ilustrasi Isi Piringku di aplikasi. */
export const CLASSIC_ROUND: readonly FoodKey[] = ["nasi", "jagung", "bayam", "wortel", "ikan", "telur", "tempe", "pisang", "jeruk"];

/** Angka acak tetap dari teks (FNV-1a + xorshift): hari yang sama selalu memberi urutan yang sama. */
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Makanan piring hari ini: tiap bagian diambil acak (tetap untuk satu hari) sesuai `ROUND_SHAPE`. */
export function roundFor(day: string): FoodKey[] {
  const rand = seeded(`piring:${day}`);
  return (Object.keys(ROUND_SHAPE) as PlatePartKey[]).flatMap((part) =>
    shuffle(
      FOODS.filter((f) => f.part === part),
      rand,
    )
      .slice(0, ROUND_SHAPE[part])
      .map((f) => f.key),
  );
}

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

export const plateFull = (state: PiriState) => roundFor(state.day).every((k) => state.placed.includes(k));

/** Taruh makanan di bagian piring. Salah bagian = tidak ada nilai gagal, cukup "coba bagian lain". */
export function placeFood(state: PiriState, key: FoodKey, part: PlatePartKey): { state: PiriState; ok: boolean } {
  const food = FOODS.find((f) => f.key === key);
  if (!food || food.part !== part || !roundFor(state.day).includes(key)) return { state, ok: false };
  if (state.placed.includes(key)) return { state, ok: true };
  const next = { ...state, placed: [...state.placed, key] };
  return { state: plateFull(next) ? { ...next, plates: state.plates + 1 } : next, ok: true };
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
    { key: PILIH_STICKER, label: "Jago Memilih", image: "bintang", unlocked: state.stickers.includes(PILIH_STICKER) },
  ] as const;
}

/* ---------- Pilih Makanan (D-041) ---------- */

export type PilihGroup = "harian" | "sesekali";

/**
 * Kartu foto (public/piri/pilih). "harian" = kelompok Isi Piringku dan air putih. "sesekali" hanya pangan yang
 * jelas bersumber: tinggi gula/garam/lemak atau olahan (Permenkes 41/2014, pesan "batasi pangan manis, asin, dan
 * berlemak"), minuman manis termasuk jus (WHO & UNICEF 2021, indikator SwB), dan kopi/minuman berkafein (Healthy
 * Eating Research 2019, konsensus AAP/AND/AAPD/AHA: tidak dianjurkan untuk anak 0–5 tahun).
 */
export const PILIH_CARDS = [
  { key: "beras", label: "Beras", group: "harian", why: "Beras jadi nasi, makanan pokok." },
  { key: "kentang", label: "Kentang", group: "harian", why: "Kentang termasuk makanan pokok." },
  { key: "roti", label: "Roti", group: "harian", why: "Roti termasuk makanan pokok." },
  { key: "oat", label: "Oat", group: "harian", why: "Oat termasuk makanan pokok." },
  { key: "makaroni", label: "Makaroni", group: "harian", why: "Makaroni termasuk makanan pokok." },
  { key: "telur", label: "Telur", group: "harian", why: "Telur lauk hewani, bantu kamu tumbuh." },
  { key: "ayam", label: "Daging ayam", group: "harian", why: "Ayam lauk hewani, bantu kamu tumbuh." },
  { key: "daging", label: "Daging sapi", group: "harian", why: "Daging lauk hewani, kaya zat besi." },
  { key: "susu", label: "Susu", group: "harian", why: "Susu tawar baik untuk tulang." },
  { key: "kol", label: "Kol", group: "harian", why: "Kol sayur, isi setengah piringmu dengan sayur dan buah." },
  { key: "paprika", label: "Paprika", group: "harian", why: "Paprika sayur yang warna-warni." },
  { key: "timun", label: "Timun", group: "harian", why: "Timun sayur yang segar." },
  { key: "pisang", label: "Pisang", group: "harian", why: "Pisang buah yang manis alami." },
  { key: "apel", label: "Apel", group: "harian", why: "Apel buah, enak dimakan utuh." },
  { key: "anggur", label: "Anggur", group: "harian", why: "Anggur buah. Minta Ibu memotongnya kecil-kecil." },
  { key: "stroberi", label: "Stroberi", group: "harian", why: "Stroberi buah yang segar." },
  { key: "alpukat", label: "Alpukat", group: "harian", why: "Alpukat buah yang lembut." },
  { key: "air-putih", label: "Air putih", group: "harian", why: "Air putih minuman terbaik setiap hari." },
  { key: "saus-tomat", label: "Saus tomat", group: "sesekali", why: "Saus botol banyak gula dan garam. Sedikit saja, sesekali." },
  { key: "mayones", label: "Mayones", group: "sesekali", why: "Mayones banyak lemak. Sesekali saja, ya." },
  { key: "ham", label: "Ham", group: "sesekali", why: "Daging olahan banyak garam. Pilih daging atau ikan segar." },
  { key: "bacon", label: "Bacon", group: "sesekali", why: "Bacon daging olahan, asin dan berlemak. Sesekali saja." },
  { key: "jus-botol", label: "Jus botol", group: "sesekali", why: "Jus botol termasuk minuman manis. Lebih baik makan buahnya." },
  { key: "kopi", label: "Kopi", group: "sesekali", why: "Kopi minuman orang dewasa, bukan untuk anak." },
] as const satisfies readonly { key: string; label: string; group: PilihGroup; why: string }[];

export type PilihCard = (typeof PILIH_CARDS)[number];
export const PILIH_STICKER = "jago-memilih";
/** Satu babak: 5 kartu harian + 3 kartu sesekali, diacak. */
export const PILIH_DECK = { harian: 5, sesekali: 3 } as const;

export function pilihDeck(seed: string): PilihCard[] {
  const rand = seeded(`pilih:${seed}`);
  const pick = (group: PilihGroup) =>
    shuffle(
      PILIH_CARDS.filter((c) => c.group === group),
      rand,
    ).slice(0, PILIH_DECK[group]);
  return shuffle([...pick("harian"), ...pick("sesekali")], rand);
}

/** Babak selesai: stiker "Jago Memilih" (sekali). Tidak ada nilai salah; anak cukup menyelesaikan babak. */
export function finishPilih(state: PiriState): PiriState {
  return state.stickers.includes(PILIH_STICKER) ? state : { ...state, stickers: [...state.stickers, PILIH_STICKER] };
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
