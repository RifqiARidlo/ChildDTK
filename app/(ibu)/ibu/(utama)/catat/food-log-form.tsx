"use client";

import { Check } from "lucide-react";
import { useActionState, useState } from "react";
import { saveFoodLog } from "@/app/(ibu)/ibu/actions";
import { ButtonLink } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { ChipButton } from "@/components/ui/chip";
import { SegmentBar } from "@/components/ui/progress-bar";
import { SubmitButton } from "@/components/ui/submit-button";
import { clinicalRules } from "@/config/clinical-rules";
import { CUSTOM_GROUPS, CUSTOM_NAME_MAX, customFoodKey, parseCustomFood, type CustomFood } from "@/lib/domain/custom-food";
import { computeMdd, FOOD_GROUPS, type FoodGroupId } from "@/lib/domain/mdd";
import { EMPTY_STATE } from "@/lib/form-state";
import { pickSuggestion } from "@/lib/suggest";

type Food = { key: string; name: string; group: FoodGroupId; animalSource: boolean; featured: boolean };

export function FoodLogForm({
  childId,
  initial,
  foods,
  recipeFoods,
  scored,
}: {
  childId: string;
  initial: string[];
  foods: Food[];
  recipeFoods: string[];
  scored: boolean;
}) {
  const [state, action] = useActionState(saveFoodLog, EMPTY_STATE);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(initial));
  const [showAll, setShowAll] = useState(false);
  const [custom, setCustom] = useState<CustomFood[]>(() =>
    initial.map(parseCustomFood).filter((f): f is CustomFood => f !== null),
  );
  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState<FoodGroupId>(CUSTOM_GROUPS[0]!);
  const [addError, setAddError] = useState<string | null>(null);
  const eaten = [...foods, ...custom].filter((f) => selected.has(f.key));
  const mdd = computeMdd(eaten);
  const suggestion = pickSuggestion(mdd, foods, new Set(recipeFoods));
  const visible = foods.filter((f) => showAll || f.featured || selected.has(f.key));
  const groups = [...FOOD_GROUPS].sort(
    (a, b) => Number(mdd.emptyGroups.includes(a.id)) - Number(mdd.emptyGroups.includes(b.id)),
  );

  const toggle = (key: string) => {
    const next = new Set(selected);
    if (!next.delete(key)) next.add(key);
    setSelected(next);
  };
  const addCustom = () => {
    const existing = foods.find((f) => f.name.toLowerCase() === newName.trim().toLowerCase());
    const key = existing?.key ?? customFoodKey(newGroup, newName);
    if (!key) {
      setAddError(`Tulis nama makanan 2–${CUSTOM_NAME_MAX} huruf, tanpa simbol khusus.`);
      return;
    }
    const parsed = parseCustomFood(key);
    if (parsed && !custom.some((c) => c.key === key)) setCustom([...custom, parsed]);
    setSelected(new Set(selected).add(key));
    setNewName("");
    setAddError(null);
  };
  const chip = (f: Food | CustomFood) => (
    <ChipButton
      key={f.key}
      state={selected.has(f.key) ? "selected" : "default"}
      aria-pressed={selected.has(f.key)}
      onClick={() => toggle(f.key)}
    >
      {f.name}
    </ChipButton>
  );

  return (
    <form
      action={action}
      className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-8"
    >
      <input type="hidden" name="childId" value={childId} />
      {[...selected].map((key) => (
        <input key={key} type="hidden" name="keys" value={key} />
      ))}
      <div data-guide="catat-pilih" className="flex flex-col gap-4 lg:rounded-lg lg:border lg:border-border-default lg:bg-bg-surface lg:p-6">
        <p className="type-body text-text-secondary">
          Ketuk semua yang dimakan si kecil hari ini. Satu bahan cukup sekali.
        </p>
        {showAll ? (
          FOOD_GROUPS.map((g) => (
            <fieldset key={g.id} className="flex flex-col gap-2">
              <legend className="mb-2 type-label text-text-secondary">{g.label}</legend>
              <div className="flex flex-wrap gap-2">{foods.filter((f) => f.group === g.id).map(chip)}</div>
            </fieldset>
          ))
        ) : (
          <div className="flex flex-wrap gap-2">
            {visible.map(chip)}
            {foods.length > visible.length && (
              <ChipButton onClick={() => setShowAll(true)}>+ Lainnya ({foods.length - visible.length} bahan)</ChipButton>
            )}
          </div>
        )}
        {custom.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 type-label text-text-secondary">Makanan yang Ibu tambahkan</legend>
            <div className="flex flex-wrap gap-2">{custom.map(chip)}</div>
          </fieldset>
        )}
        <fieldset className="flex flex-col gap-2 rounded-md bg-bg-page p-3">
          <legend className="sr-only">Tambah makanan yang tidak ada di daftar</legend>
          <p className="type-label">Tidak ada di daftar? Tulis sendiri</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="makanan-lain" className="sr-only">
              Nama makanan
            </label>
            <input
              id="makanan-lain"
              value={newName}
              maxLength={CUSTOM_NAME_MAX}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="Contoh: ikan tongkol, buah naga"
              aria-invalid={addError ? true : undefined}
              aria-describedby={addError ? "makanan-lain-galat" : undefined}
              className="min-h-12 min-w-0 flex-1 rounded-sm border border-border-strong bg-bg-surface px-3 type-body placeholder:text-text-secondary"
            />
            <label htmlFor="kelompok-lain" className="sr-only">
              Kelompok pangan
            </label>
            <select
              id="kelompok-lain"
              value={newGroup}
              onChange={(e) => setNewGroup(Number(e.target.value) as FoodGroupId)}
              className="min-h-12 rounded-sm border border-border-strong bg-bg-surface px-3 type-body"
            >
              {FOOD_GROUPS.filter((g) => CUSTOM_GROUPS.includes(g.id)).map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addCustom}
              className="min-h-12 rounded-sm border border-border-brand bg-bg-surface px-4 type-label text-action-primary hover:bg-bg-subtle"
            >
              Tambah
            </button>
          </div>
          {addError && (
            <p id="makanan-lain-galat" className="type-small text-status-bahaya-fg">
              {addError}
            </p>
          )}
          <p className="type-caption text-text-secondary">
            Pilih kelompok pangannya supaya ikut dihitung di skor. Ragu? Tanyakan ke kader.
          </p>
        </fieldset>
      </div>
      <div className="flex flex-col gap-4 lg:sticky lg:top-24">
        {scored ? (
          <Card className="flex flex-col gap-3 p-4">
            <p className="flex items-center gap-3" aria-live="polite">
              <span className="type-display text-text-brand">{mdd.score}/8</span>
              <span className="type-small text-text-secondary">
                kelompok pangan tercapai
                <br />
                target minimal {clinicalRules.mdd.minGroups}
              </span>
            </p>
            <SegmentBar total={FOOD_GROUPS.length} filled={mdd.score} />
            <ul className="flex flex-col gap-2">
              {groups.map((g) => {
                const items = eaten.filter((f) => f.group === g.id).map((f) => f.name);
                const present = items.length > 0;
                return (
                  <li key={g.id} className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full border ${present ? "border-status-normal-fg bg-status-normal-bg text-status-normal-fg" : "border-border-strong"}`}
                    >
                      {present && <Check className="size-3.5" />}
                    </span>
                    <span className={`flex-1 ${present ? "type-label" : "type-small text-text-secondary"}`}>
                      {g.label}
                    </span>
                    <span className="text-right type-small text-text-secondary">
                      {present ? items.join(", ") : <span aria-label="belum ada">—</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            {mdd.achieved ? (
              <p className="rounded-md bg-status-normal-bg p-3 type-body-strong">Target hari ini tercapai.</p>
            ) : (
              <div className="rounded-md bg-bg-warm p-3">
                <p className="type-body-strong">Tambah {mdd.remaining} kelompok lagi untuk mencapai target.</p>
                {suggestion && (
                  <p className="type-body">Coba {suggestion.food.name.toLowerCase()} untuk makan berikutnya.</p>
                )}
              </div>
            )}
            {!mdd.achieved && suggestion?.hasRecipe && (
              <ButtonLink variant="secondary" href={`/ibu/resep?bahan=${suggestion.food.key}`}>
                Lihat resep dengan {suggestion.food.name.toLowerCase()}
              </ButtonLink>
            )}
            {!mdd.achieved && (
              <ButtonLink variant="ghost" href="/ibu/belajar/keragaman-pangan">
                Pelajari: keragaman 8 kelompok
              </ButtonLink>
            )}
            <p className="type-caption text-text-secondary">Sumber: {clinicalRules.mdd.source}</p>
          </Card>
        ) : (
          <Notice tone="info">Skor keragaman pangan dihitung untuk anak usia 6–23 bulan.</Notice>
        )}
        {state.error && <Notice tone="error">{state.error}</Notice>}
        {state.success && <Notice tone="success">{state.success}</Notice>}
        <SubmitButton>Simpan catatan hari ini</SubmitButton>
      </div>
    </form>
  );
}
