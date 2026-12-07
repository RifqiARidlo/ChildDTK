import { describe, expect, it } from "vitest";
import { archiveReasonLabel, confirmsName } from "@/lib/domain/archive";

describe("konfirmasi hapus anak", () => {
  it("cocok tanpa peduli spasi dan huruf besar", () => {
    expect(confirmsName("  aisyah   PUTRI ", "Aisyah Putri")).toBe(true);
  });
  it("menolak nama lain atau kosong", () => {
    expect(confirmsName("Aisyah", "Aisyah Putri")).toBe(false);
    expect(confirmsName("   ", "")).toBe(false);
  });
  it("label alasan", () => {
    expect(archiveReasonLabel("ganda")).toBe("Data ganda");
    expect(archiveReasonLabel(null)).toBe("Tidak disebut");
  });
});
