import { Disclaimer, TitleBar } from "@/components/ibu/app-bar";
import { ChildPicker } from "@/components/ibu/child-picker";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireMother } from "@/lib/auth/require-role";
import { foodItems, recipes } from "@/lib/content";
import { formatLongDate, today } from "@/lib/date";
import { foodKeysOn, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { mddApplies } from "@/lib/domain/mdd";
import { FoodLogForm } from "./food-log-form";

export const metadata = { title: "Catat makan" };

export default async function FoodLogPage() {
  const profile = await requireMother();
  const date = today();
  const { all, child } = await selectedChild(profile.id);
  if (!child) {
    return (
      <>
        <TitleBar title="Catat makan" />
        <main className="px-4 py-5 lg:px-8 lg:py-8">
          <EmptyState
            title="Belum ada data anak"
            body="Catat makan bisa dipakai setelah data anak diisi."
            action={<ButtonLink href="/ibu/onboarding?jalur=balita">Isi data anak</ButtonLink>}
          />
        </main>
      </>
    );
  }
  const keys = await foodKeysOn(child.id, date);
  const months = ageMonths(daysBetween(child.birthDate, date));
  return (
    <>
      <TitleBar title="Catat makan" subtitle="Skor keragaman dihitung dari 8 kelompok pangan WHO/UNICEF." />
      <main className="flex flex-col gap-4 px-4 py-4 lg:px-8 lg:py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-body-strong">Hari ini · {formatLongDate(date)}</p>
          <ChildPicker
            selectedId={child.id}
            options={all.map((c) => ({
              id: c.id,
              label: `${c.name} · ${ageMonths(daysBetween(c.birthDate, date))} bln`,
            }))}
          />
        </div>
        <FoodLogForm
          key={child.id}
          childId={child.id}
          initial={keys}
          scored={mddApplies(months)}
          foods={foodItems().map(({ key, name, group, animalSource, featured }) => ({
            key,
            name,
            group,
            animalSource,
            featured,
          }))}
          recipeFoods={[...new Set(recipes().flatMap((r) => r.ingredients.map((i) => i.foodKey)))]}
        />
        <Disclaimer />
      </main>
    </>
  );
}
