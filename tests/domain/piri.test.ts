import { describe, expect, it } from "vitest";
import {
  CLASSIC_ROUND,
  DAILY_LIMIT_SEC,
  finishPilih,
  FOODS,
  forDay,
  freshState,
  isLocked,
  loadState,
  meetVeg,
  partAt,
  PILIH_CARDS,
  PILIH_STICKER,
  pilihDeck,
  placeFood,
  plateFull,
  ROUND_SHAPE,
  roundFor,
  starsToday,
  stickerShelf,
  tick,
  toggleMission,
} from "@/lib/domain/piri";
import { PLATE_PARTS } from "@/lib/isi-piringku-parts";

const D1 = "2026-12-10";
const D2 = "2026-12-11";
const part = (k: string) => FOODS.find((f) => f.key === k)!.part;
const fill = (s: ReturnType<typeof freshState>) => {
  for (const k of roundFor(s.day)) s = placeFood(s, k, part(k)).state;
  return s;
};

describe("Main Bareng Piri", () => {
  it("makanan hanya menempel di bagian piring yang benar; piring penuh dihitung sekali", () => {
    let s = freshState(D1);
    const first = roundFor(D1)[0]!;
    expect(placeFood(s, first, part(first) === "sayur" ? "buah" : "sayur").ok).toBe(false);
    s = fill(s);
    expect(s.placed).toHaveLength(9);
    expect(plateFull(s)).toBe(true);
    expect(s.plates).toBe(1);
    expect(placeFood(s, first, part(first)).state.plates).toBe(1);
  });

  it("piring hari ini: 9 makanan sesuai bentuk piring, tetap sepanjang hari, berganti antarhari", () => {
    const r = roundFor(D1);
    expect(r).toHaveLength(9);
    expect(new Set(r).size).toBe(9);
    for (const [p, n] of Object.entries(ROUND_SHAPE)) expect(r.filter((k) => part(k) === p)).toHaveLength(n);
    expect(roundFor(D1)).toEqual(r);
    const days = Array.from({ length: 10 }, (_, i) => roundFor(`2026-12-${String(i + 1).padStart(2, "0")}`).join());
    expect(new Set(days).size).toBeGreaterThan(1);
    expect(CLASSIC_ROUND.filter((k) => FOODS.some((f) => f.key === k))).toHaveLength(9);
  });

  it("makanan di luar piring hari ini tidak bisa ditaruh", () => {
    const off = FOODS.find((f) => !roundFor(D1).includes(f.key))!;
    expect(placeFood(freshState(D1), off.key, off.part).ok).toBe(false);
  });

  it("Pilih Makanan: 5 kartu harian + 3 sesekali, tanpa kembar, stiker sekali", () => {
    const deck = pilihDeck("a");
    expect(deck).toHaveLength(8);
    expect(new Set(deck.map((c) => c.key)).size).toBe(8);
    expect(deck.filter((c) => c.group === "sesekali")).toHaveLength(3);
    expect(pilihDeck("a")).toEqual(deck);
    expect(PILIH_CARDS.every((c) => c.why.length > 0)).toBe(true);
    const s = finishPilih(finishPilih(freshState(D1)));
    expect(s.stickers).toEqual([PILIH_STICKER]);
    expect(stickerShelf(s).find((x) => x.key === PILIH_STICKER)?.unlocked).toBe(true);
  });

  it("kenalan sayur berhenti di 15 dan membuka stiker sahabat", () => {
    let s = freshState(D1);
    for (let i = 0; i < 20; i++) s = meetVeg(s, "bayam");
    expect(s.exposure.bayam).toBe(15);
    expect(s.stickers).toEqual(["sahabat-bayam"]);
    expect(stickerShelf(s).find((x) => x.key === "sahabat-bayam")?.unlocked).toBe(true);
  });

  it("bintang: piring penuh 2, kenal wortel ≥ 8 kali 1, tiap misi 1", () => {
    let s = fill(freshState(D1));
    for (let i = 0; i < 8; i++) s = meetVeg(s, "wortel");
    s = toggleMission(toggleMission(s, "cium"), "pegang");
    expect(starsToday(s)).toBe(5);
    expect(starsToday(toggleMission(s, "cium"))).toBe(4);
  });

  it("kuota 5 menit per hari; hari baru mengulang waktu, piring, misi tetapi menyimpan kenalan dan stiker", () => {
    let s = tick(freshState(D1), DAILY_LIMIT_SEC + 30);
    expect(isLocked(s)).toBe(true);
    const first = roundFor(D1)[0]!;
    s = meetVeg(placeFood(toggleMission(s, "ambil"), first, part(first)).state, "wortel");
    const next = forDay(s, D2);
    expect(isLocked(next)).toBe(false);
    expect(next.placed).toEqual([]);
    expect(next.mission).toEqual([]);
    expect(next.exposure.wortel).toBe(1);
  });

  it("data tersimpan yang rusak atau tidak dikenal diganti data baru", () => {
    expect(loadState("{bukan json", D1)).toEqual(freshState(D1));
    expect(loadState(JSON.stringify({ ...freshState(D1), secs: -5 }), D1)).toEqual(freshState(D1));
    expect(loadState(JSON.stringify({ ...freshState(D1), placed: ["permen"] }), D1)).toEqual(freshState(D1));
    expect(loadState(JSON.stringify(tick(freshState(D1), 60)), D1).secs).toBe(60);
  });

  it("titik di piring dipetakan ke bagian yang sama dengan ilustrasi Isi Piringku", () => {
    // Searah jarum jam dari atas: pokok 1/3, sayur 1/3, lauk 1/6, buah 1/6.
    expect(partAt(10, -50, 100, PLATE_PARTS)).toBe("pokok");
    expect(partAt(0, 50, 100, PLATE_PARTS)).toBe("sayur");
    expect(partAt(-50, 10, 100, PLATE_PARTS)).toBe("lauk");
    expect(partAt(-10, -50, 100, PLATE_PARTS)).toBe("buah");
    expect(partAt(0, 150, 100, PLATE_PARTS)).toBeNull();
  });
});
