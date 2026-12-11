import { features } from "@/config/features";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getRecipe, recipes } from "@/lib/content";
import { GUIDES } from "@/lib/guide";
import { recipeIcon } from "@/lib/recipe-visual";
import { filterRecipes } from "@/lib/recommend";

/** `/ibu/resep` → `app/(ibu)/ibu/(utama)/resep/page.tsx` atau `app/(ibu)/ibu/resep/page.tsx`. */
function routeExists(href: string): boolean {
  const [, area, ...rest] = href.split("/");
  const group = area === "ibu" ? "(ibu)" : "(kader)";
  const tail = rest.join("/");
  return [`app/${group}/${area}/(utama)/${tail}/page.tsx`, `app/${group}/${area}/${tail}/page.tsx`].some((p) => existsSync(p));
}

const sources = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => readFileSync(join(dir, f), "utf8"));
const ALL_TSX = [...sources("app"), ...sources("components")].join("\n");
const NAV_TSX = ["components/ui/bottom-nav.tsx", "components/ui/sidebar-nav.tsx"]
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");

/** `nav-x` dibuat dari href menu; selain itu harus ada atribut `guide="x"`/`data-guide="x"` di kode. */
function targetExists(target: string): boolean {
  if (target.startsWith("nav-")) return new RegExp(`"/(ibu|kader)/${target.slice(4)}"`).test(NAV_TSX);
  return ALL_TSX.includes(`guide="${target}"`);
}

describe("panduan pengguna", () => {
  it.each(Object.entries(GUIDES))("%s: halaman dan elemen sorotan ada", (kind, steps) => {
    expect(steps.length).toBeGreaterThanOrEqual(5);
    expect(steps[0]?.target).toBeUndefined();
    // Ibu: tombol Panduan ada di Profil, jadi langkah terakhir menyorot menu Profil.
    expect(steps.at(-1)?.target).toBe(kind.startsWith("ibu") ? "nav-profil" : "panduan");
    for (const s of steps) {
      if (s.page) expect(routeExists(s.page), s.page).toBe(true);
      if (s.target) expect(targetExists(s.target), s.target).toBe(true);
    }
  });
  it("ANC hanya untuk bidan dan admin, dan hilang saat modul disembunyikan (D-042); Kelola akun untuk faskes dan admin", () => {
    const pages = (kind: keyof typeof GUIDES) => GUIDES[kind].map((s) => s.page);
    expect(pages("kader")).not.toContain("/kader/anc");
    if (features.anc) expect(pages("bidan")).toContain("/kader/anc");
    else for (const kind of ["bidan", "admin"] as const) expect(pages(kind)).not.toContain("/kader/anc");
    expect(pages("bidan")).not.toContain("/kader/akun");
    expect(pages("admin")).toContain("/kader/akun");
    expect(pages("faskes")).toContain("/kader/akun");
    expect(pages("faskes")).not.toContain("/kader/anc");
    expect(pages("admin")).toContain("/kader/faskes");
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

describe("resep dengan bahan tulis sendiri", () => {
  it("bahan bebas mencocokkan judul atau nama bahan", () => {
    const all = filterRecipes({ ageRange: null, foods: [], search: "" });
    const byTerm = filterRecipes({ ageRange: null, foods: [], search: "", terms: ["tempe"] });
    expect(byTerm.length).toBeGreaterThan(0);
    expect(byTerm.length).toBeLessThan(all.length);
    expect(filterRecipes({ ageRange: null, foods: [], search: "", terms: ["durian montong"] })).toHaveLength(0);
  });
  it("digabung (atau) dengan chip bahan", () => {
    const tempe = filterRecipes({ ageRange: null, foods: [], search: "", terms: ["tempe"] }).length;
    const both = filterRecipes({ ageRange: null, foods: ["telur-ayam"], search: "", terms: ["tempe"] }).length;
    expect(both).toBeGreaterThanOrEqual(tempe);
  });
});

describe("Isi Piringku per usia", () => {
  it("usia anak dipetakan ke pilihan usia piring", async () => {
    const { plateAgeFor } = await import("@/lib/isi-piringku-parts");
    expect([3, 6, 8, 9, 11, 12, 23, 24, 40].map(plateAgeFor)).toEqual([
      "6-8", "6-8", "6-8", "9-11", "9-11", "12-23", "12-23", "24+", "24+",
    ]);
  });

  it("setiap pilihan usia punya resep yang cocok untuk tiap bagian piring yang punya resep", async () => {
    const { plateLinksByAge, plateChildNote } = await import("@/lib/isi-piringku");
    const { getRecipe } = await import("@/lib/content");
    const { PLATE_AGES } = await import("@/lib/isi-piringku-parts");
    const byAge = plateLinksByAge();
    for (const age of PLATE_AGES) {
      for (const links of Object.values(byAge[age.key])) {
        for (const r of links.recipes) {
          const recipe = getRecipe(r.href.split("/").pop()!);
          expect(recipe).toBeDefined();
          expect(recipe!.ageMonths[0] <= age.recipeRange[1] && recipe!.ageMonths[1] >= age.recipeRange[0]).toBe(true);
        }
      }
    }
    expect(plateChildNote()?.source).toContain("Kemenkes");
  });
});
