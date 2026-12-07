import { describe, expect, it } from "vitest";
import { formatDuration, normalizePath, pageLabel } from "@/lib/domain/activity";

describe("log aktivitas", () => {
  it("jalur dinormalkan tanpa query dan ID", () => {
    expect(normalizePath("/kader/anak/5a5118b1-03b0-4cb1-ba2b-2b7eb6f7bc77/ukur?x=1")).toBe("/kader/anak/:id/ukur");
    expect(normalizePath("/kader/anak?q=Aisyah")).toBe("/kader/anak");
    expect(normalizePath("/ibu/beranda/")).toBe("/ibu/beranda");
    expect(normalizePath("/")).toBe("/");
  });
  it("menolak yang bukan halaman", () => {
    expect(normalizePath("https://contoh.id/")).toBeNull();
    expect(normalizePath("//contoh.id")).toBeNull();
    expect(normalizePath("/api/kunjungan")).toBeNull();
  });
  it("label halaman", () => {
    expect(pageLabel("/kader/anak/:id/hasil/:id")).toBe("Kader · Hasil ukur");
    expect(pageLabel("/ibu/belajar/gizi-seimbang/kuis")).toBe("Ibu · Kuis");
    expect(pageLabel("/tidak-dikenal")).toBe("/tidak-dikenal");
  });
  it("format durasi", () => {
    expect(formatDuration(45_000)).toBe("45 dtk");
    expect(formatDuration(3 * 60_000)).toBe("3 mnt");
    expect(formatDuration(65 * 60_000)).toBe("1 jam 5 mnt");
  });
});
