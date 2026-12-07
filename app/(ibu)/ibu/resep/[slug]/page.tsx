import { notFound } from "next/navigation";
import { BackBar, Disclaimer, DraftNote } from "@/components/ibu/app-bar";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { requireMother } from "@/lib/auth/require-role";
import { getFood, getRecipe, recipeHasAnimal } from "@/lib/content";
import { formatNumber } from "@/lib/domain/format";
import { ageBandLabel } from "@/lib/recommend";
import { RecipeArt } from "@/components/ibu/recipe-art";
import { recipeIcon } from "@/lib/recipe-visual";

export const metadata = { title: "Resep" };

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireMother();
  const recipe = getRecipe((await params).slug);
  if (!recipe) notFound();
  return (
    <>
      <BackBar title="Resep MP-ASI" href="/ibu/resep" />
      <main className="flex flex-col gap-4 px-4 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-8 lg:px-8">
        <div className="flex flex-col items-start gap-2 lg:col-span-2">
          <RecipeArt
            icon={recipeIcon(recipe)}
            animal={recipeHasAnimal(recipe)}
            className="mb-2 h-32 w-full lg:h-48 [&>svg]:size-20"
          />
          <h1 className="type-heading-lg lg:type-hero">{recipe.title}</h1>
          <p className="type-body text-text-secondary">
            {[
              ageBandLabel(recipe.ageMonths),
              recipe.minutes && `${recipe.minutes} menit`,
              recipe.portions && `${recipe.portions} porsi`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {recipeHasAnimal(recipe) ? <Chip state="done">Hewani</Chip> : <Chip>Nabati</Chip>}
        </div>
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2 p-4 lg:p-5">
            <h2 className="type-title">Bahan</h2>
            <ul className="flex flex-col gap-2">
              {recipe.ingredients.map((i) =>
                i.text ? (
                  <li key={i.foodKey} className="type-body">
                    {i.text}
                  </li>
                ) : (
                  <li key={i.foodKey} className="flex justify-between gap-3 type-body">
                    <span>{getFood(i.foodKey)?.name ?? i.foodKey}</span>
                    <span className="text-text-secondary">
                      {i.grams === null ? "takaran belum ada" : `${formatNumber(i.grams, 0)} g`}
                    </span>
                  </li>
                ),
              )}
            </ul>
            {recipe.extras.length > 0 && (
              <>
                <h3 className="mt-2 type-body-strong">Bahan pelengkap &amp; bumbu</h3>
                <ul className="flex list-disc flex-col gap-1 pl-5 type-small text-text-secondary">
                  {recipe.extras.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </>
            )}
          </Card>
          <Card className="flex flex-col gap-2 p-4 lg:p-5">
            <h2 className="type-title">Langkah</h2>
            <ol className="flex list-decimal flex-col gap-2 pl-5 type-body">
              {recipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {recipe.note && <p className="rounded-md bg-bg-page p-3 type-small">Catatan: {recipe.note}</p>}
          </Card>
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Card tone="subtle" className="flex flex-col gap-2 p-4 lg:p-5">
            <h2 className="type-title">Energi &amp; protein per {recipe.nutrition?.per ?? "porsi"}</h2>
            {recipe.nutrition ? (
              <>
                <p className="type-body">
                  {formatNumber(recipe.nutrition.energyKcal, 0)} kkal · {formatNumber(recipe.nutrition.proteinG)} g
                  protein
                  {recipe.nutrition.fatG !== undefined && ` · ${formatNumber(recipe.nutrition.fatG)} g lemak`}
                </p>
                <p className="type-caption text-text-secondary">
                  {recipe.nutrition.basis === "buku" ? "Angka dari sumber resep." : "Dihitung dari TKPI 2017."}
                </p>
              </>
            ) : (
              <p className="type-body">Belum dihitung.</p>
            )}
          </Card>
          <p className="type-caption text-text-secondary">Sumber: {recipe.source}</p>
          {recipe.draft && <DraftNote />}
          <Disclaimer />
        </div>
      </main>
    </>
  );
}
