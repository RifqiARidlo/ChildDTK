import { Search } from "lucide-react";
import Link from "next/link";
import { Disclaimer, TitleBar } from "@/components/ibu/app-bar";
import { RecipeArt } from "@/components/ibu/recipe-art";
import { Chip, ChipLink } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { requireMother } from "@/lib/auth/require-role";
import { foodItems, getFood, recipeHasAnimal, recipes } from "@/lib/content";
import { today } from "@/lib/date";
import { selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { CUSTOM_NAME_MAX, cleanFoodName } from "@/lib/domain/custom-food";
import { formatNumber } from "@/lib/domain/format";
import { recipeIcon } from "@/lib/recipe-visual";
import { AGE_BANDS, ageBandLabel, filterRecipes } from "@/lib/recommend";

export const metadata = { title: "Resep MP-ASI" };

const AGES = AGE_BANDS;
const FEATURED_COUNT = 4;

type Query = { usia?: string | string[]; bahan?: string | string[]; lain?: string | string[]; q?: string | string[] };
const MAX_TERMS = 5;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function RecipesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const profile = await requireMother();
  const query = await searchParams;
  const { child } = await selectedChild(profile.id);
  const months = child ? ageMonths(daysBetween(child.birthDate, today())) : null;
  const search = (first(query.q) ?? "").slice(0, 100);
  const foods = [query.bahan ?? []].flat().filter((key) => getFood(key));
  // Bahan tulis sendiri: dirapikan, tanpa duplikat, paling banyak 5.
  const terms = [
    ...new Set([query.lain ?? []].flat().flatMap((t) => cleanFoodName(t)?.toLowerCase() ?? [])),
  ].slice(0, MAX_TERMS);
  const fromProfile = AGES.find((a) => months !== null && months >= a.range[0] && months <= a.range[1]);
  const usia = first(query.usia);
  // Tanpa pilihan: pakai usia anak dari profil. "semua" mematikan filter usia.
  const age = usia === undefined ? fromProfile : AGES.find((a) => a.key === usia);
  const list = filterRecipes({ ageRange: age?.range ?? null, foods, search, terms });

  const href = (next: { usia?: string; bahan?: string[]; lain?: string[] }) => {
    const params = new URLSearchParams();
    params.set("usia", next.usia ?? age?.key ?? "semua");
    for (const key of next.bahan ?? foods) params.append("bahan", key);
    for (const term of next.lain ?? terms) params.append("lain", term);
    if (search) params.set("q", search);
    return `/ibu/resep?${params}`;
  };
  const toggle = (key: string) => (foods.includes(key) ? foods.filter((f) => f !== key) : [...foods, key]);

  const used = new Set(recipes().flatMap((r) => r.ingredients.map((i) => i.foodKey)));
  const options = foodItems().filter((f) => used.has(f.key));
  const shown = options.filter((f, i) => i < FEATURED_COUNT || foods.includes(f.key));
  const rest = options.filter((f) => !shown.includes(f));

  return (
    <>
      <TitleBar title="Resep MP-ASI" subtitle="Pangan lokal, sesuai usia si kecil dan bahan yang ada di rumah." />
      <main className="flex flex-col gap-4 px-4 py-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8 lg:py-6">
        <div data-guide="resep-filter" className="flex flex-col gap-4 lg:sticky lg:top-24 lg:rounded-lg lg:border lg:border-border-default lg:bg-bg-surface lg:p-5">
          <form
            role="search"
            className="flex min-h-12 items-center gap-2 rounded-sm border border-border-strong bg-bg-surface px-4"
          >
            <Search aria-hidden className="size-5 text-text-secondary" />
            <label htmlFor="q" className="sr-only">
              Cari bahan atau resep
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={search}
              placeholder="Cari bahan: telur, tempe, bayam…"
              className="min-h-12 w-full min-w-0 flex-1 bg-transparent type-body placeholder:text-text-secondary"
            />
            <input type="hidden" name="usia" value={age?.key ?? "semua"} />
            {foods.map((key) => (
              <input key={key} type="hidden" name="bahan" value={key} />
            ))}
            {terms.map((term) => (
              <input key={term} type="hidden" name="lain" value={term} />
            ))}
          </form>
          <section className="flex flex-col gap-2">
            <h2 className="type-label">Usia anak</h2>
            <div className="flex flex-wrap gap-2">
              {AGES.map((a) => (
                <ChipLink key={a.key} selected={a === age} href={href({ usia: a === age ? "semua" : a.key })}>
                  {a.label}
                </ChipLink>
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="type-label">Bahan yang ada di rumah</h2>
            <div className="flex flex-wrap gap-2">
              {shown.map((f) => (
                <ChipLink key={f.key} selected={foods.includes(f.key)} href={href({ bahan: toggle(f.key) })}>
                  {f.name}
                </ChipLink>
              ))}
            </div>
            {rest.length > 0 && (
              <details>
                <summary className="inline-flex min-h-12 items-center rounded-full border border-border-default bg-bg-surface px-4 type-label">
                  + Bahan lain
                </summary>
                <div className="mt-2 flex flex-wrap gap-2">
                  {rest.map((f) => (
                    <ChipLink key={f.key} href={href({ bahan: toggle(f.key) })}>
                      {f.name}
                    </ChipLink>
                  ))}
                </div>
              </details>
            )}
            {terms.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {terms.map((term) => (
                  <ChipLink key={term} selected href={href({ lain: terms.filter((t) => t !== term) })}>
                    {term} <span aria-hidden>×</span>
                    <span className="sr-only">(hapus)</span>
                  </ChipLink>
                ))}
              </div>
            )}
            {terms.length < MAX_TERMS && (
              <form className="flex gap-2" aria-label="Tambah bahan lain">
                <input type="hidden" name="usia" value={age?.key ?? "semua"} />
                {foods.map((key) => (
                  <input key={key} type="hidden" name="bahan" value={key} />
                ))}
                {terms.map((term) => (
                  <input key={term} type="hidden" name="lain" value={term} />
                ))}
                {search && <input type="hidden" name="q" value={search} />}
                <label htmlFor="bahan-lain" className="sr-only">
                  Bahan lain yang ada di rumah
                </label>
                <input
                  id="bahan-lain"
                  name="lain"
                  required
                  minLength={2}
                  maxLength={CUSTOM_NAME_MAX}
                  placeholder="Tulis bahan lain, mis. labu"
                  className="min-h-12 min-w-0 flex-1 rounded-sm border border-border-strong bg-bg-surface px-3 type-body placeholder:text-text-secondary"
                />
                <button
                  type="submit"
                  className="min-h-12 rounded-sm border border-border-brand bg-bg-surface px-4 type-label text-action-primary hover:bg-bg-subtle"
                >
                  Tambah
                </button>
              </form>
            )}
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <p role="status" className="type-small text-text-secondary">
            {list.length} resep cocok · pangan hewani ditampilkan lebih dulu
          </p>
          {list.length === 0 && (
            <EmptyState
              title="Belum ada resep yang cocok"
              body="Kurangi pilihan bahan atau ganti usia."
              action={
                <Link
                  href="/ibu/resep?usia=semua"
                  className="inline-flex min-h-12 items-center type-body-strong text-text-brand"
                >
                  Tampilkan semua resep
                </Link>
              }
            />
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {list.map((r) => (
              <Link
                key={r.slug}
                href={`/ibu/resep/${r.slug}`}
                className="flex gap-3 rounded-lg border border-border-default bg-bg-surface p-3 transition hover:-translate-y-0.5 hover:border-border-brand hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <RecipeArt icon={recipeIcon(r)} animal={recipeHasAnimal(r)} />
                <span className="flex flex-1 flex-col items-start gap-1">
                  <span className="type-body-strong">{r.title}</span>
                  <span className="type-small text-text-secondary">
                    {ageBandLabel(r.ageMonths)}
                    {r.minutes && ` · ${r.minutes} menit`}
                  </span>
                  <span className="type-caption text-text-brand">
                    {r.nutrition
                      ? `${formatNumber(r.nutrition.energyKcal, 0)} kkal · ${formatNumber(r.nutrition.proteinG)} g protein per ${r.nutrition.per}`
                      : "Energi & protein: belum dihitung"}
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {recipeHasAnimal(r) ? <Chip state="done">Hewani</Chip> : <Chip>Nabati</Chip>}
                    {r.draft && <Chip>Draf</Chip>}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <Disclaimer />
        </div>
      </main>
    </>
  );
}
