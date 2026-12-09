import { describe, expect, it } from "vitest";
import {
  DAILY_LIMIT_SEC,
  FOODS,
  forDay,
  freshState,
  isLocked,
  loadState,
  meetVeg,
  partAt,
  placeFood,
  starsToday,
  stickerShelf,
  tick,
  toggleMission,
} from "@/lib/domain/piri";
import { PLATE_PARTS } from "@/lib/isi-piringku-parts";

const D1 = "2026-12-10";
const D2 = "2026-12-11";

describe("Main Bareng Piri", () => {
  it("makanan hanya menempel di bagian piring yang benar; piring penuh dihitung sekali", () => {
    let s = freshState(D1);
    expect(placeFood(s, "nasi", "sayur").ok).toBe(false);
    for (const f of FOODS) s = placeFood(s, f.key, f.part).state;
    expect(s.placed).toHaveLength(9);
    expect(s.plates).toBe(1);
    expect(placeFood(s, "nasi", "pokok").state.plates).toBe(1);
  });

  it("kenalan sayur berhenti di 15 dan membuka stiker sahabat", () => {
    let s = freshState(D1);
    for (let i = 0; i < 20; i++) s = meetVeg(s, "bayam");
    expect(s.exposure.bayam).toBe(15);
    expect(s.stickers).toEqual(["sahabat-bayam"]);
    expect(stickerShelf(s).find((x) => x.key === "sahabat-bayam")?.unlocked).toBe(true);
  });

  it("bintang: piring penuh 2, kenal wortel ≥ 8 kali 1, tiap misi 1", () => {
    let s = freshState(D1);
    for (const f of FOODS) s = placeFood(s, f.key, f.part).state;
    for (let i = 0; i < 8; i++) s = meetVeg(s, "wortel");
    s = toggleMission(toggleMission(s, "cium"), "pegang");
    expect(starsToday(s)).toBe(5);
    expect(starsToday(toggleMission(s, "cium"))).toBe(4);
  });

  it("kuota 5 menit per hari; hari baru mengulang waktu, piring, misi tetapi menyimpan kenalan dan stiker", () => {
    let s = tick(freshState(D1), DAILY_LIMIT_SEC + 30);
    expect(isLocked(s)).toBe(true);
    s = meetVeg(placeFood(toggleMission(s, "ambil"), "nasi", "pokok").state, "wortel");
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
