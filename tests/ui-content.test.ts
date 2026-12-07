import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getRecipe, recipes } from "@/lib/content";
import { GUIDES } from "@/lib/guide";
import { recipeIcon } from "@/lib/recipe-visual";

/** `/ibu/resep` → `app/(ibu)/ibu/(utama)/resep/page.tsx` atau `app/(ibu)/ibu/resep/page.tsx`. */
function routeExists(href: string): boolean {
  const [, area, ...rest] = href.split("/");
  const group = area === "ibu" ? "(ibu)" : "(kader)";
  const tail = rest.join("/");
  return [`app/${group}/${area}/(utama)/${tail}/page.tsx`, `app/${group}/${area}/${tail}/page.tsx`].some((p) => existsSync(p));
}

describe("panduan pengguna", () => {
  it.each(Object.entries(GUIDES))("%s: langkah lengkap dan tautan valid", (_kind, steps) => {
    expect(steps.length).toBeGreaterThanOrEqual(5);
    expect(new Set(steps.map((s) => s.title)).size).toBe(steps.length);
    for (const s of steps) {
      if (s.href) expect(routeExists(s.href), s.href).toBe(true);
      expect(Boolean(s.href)).toBe(Boolean(s.cta));
    }
  });
  it("ANC hanya untuk bidan dan admin; Kelola akun hanya admin", () => {
    const hrefs = (kind: keyof typeof GUIDES) => GUIDES[kind].map((s) => s.href);
    expect(hrefs("kader")).not.toContain("/kader/anc");
    expect(hrefs("bidan")).toContain("/kader/anc");
    expect(hrefs("bidan")).not.toContain("/kader/akun");
    expect(hrefs("admin")).toContain("/kader/akun");
  });
});

describe("ilustrasi resep", () => {
  it("ikon mengikuti bahan utama", () => {
    expect(recipeIcon(getRecipe("tim-menado-pisang")!)).not.toBe("wheat");
    const icons = recipes().map(recipeIcon);
    expect(icons).toContain("fish");
    expect(icons).toContain("egg");
  });
});
