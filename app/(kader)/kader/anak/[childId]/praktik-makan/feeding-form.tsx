"use client";

import { useActionState } from "react";
import { saveFeeding } from "@/app/(kader)/kader/actions";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { ChipInput } from "@/components/ui/chip";
import { InputNumber } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FOOD_GROUPS } from "@/lib/domain/mdd";
import { EMPTY_STATE } from "@/lib/form-state";

function YesNo({ legend, name, error }: { legend: string; name: string; error?: string }) {
  return (
    <fieldset>
      <legend className="mb-2 type-label">{legend}</legend>
      <div className="flex gap-2">
        <ChipInput type="radio" name={name} value="ya">
          Ya
        </ChipInput>
        <ChipInput type="radio" name={name} value="tidak">
          Tidak
        </ChipInput>
      </div>
      {error && (
        <p role="alert" className="mt-2 type-small text-status-bahaya-fg">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function FeedingForm({ childId }: { childId: string }) {
  const [state, action] = useActionState(saveFeeding, EMPTY_STATE);
  const { fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="childId" value={childId} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <fieldset>
        <legend className="mb-2 type-label">Kelompok pangan yang dimakan kemarin (pilih ASI bila masih menyusu)</legend>
        <div className="flex flex-wrap gap-2">
          {FOOD_GROUPS.map((g) => (
            <ChipInput key={g.id} type="checkbox" name="groups" value={g.id}>
              {g.label}
            </ChipInput>
          ))}
        </div>
      </fieldset>
      <InputNumber
        label="Berapa kali makan kemarin, termasuk selingan?"
        name="mealsYesterday"
        unit="kali"
        error={fieldErrors.mealsYesterday}
        helper="Makanan padat, lembik, atau lunak. Tidak termasuk ASI dan susu. Kosongkan bila tidak tahu."
      />
      <InputNumber
        label="Berapa kali minum susu selain ASI kemarin?"
        name="milkFeeds"
        unit="kali"
        error={fieldErrors.milkFeeds}
        helper="Susu formula, susu sapi/kambing, atau yoghurt cair. Isi 0 bila tidak ada; kosongkan bila tidak tahu."
      />
      <YesNo
        legend="Kemarin minum minuman manis? (teh manis, sirup, susu rasa, jus, minuman kemasan)"
        name="sweetDrink"
        error={fieldErrors.sweetDrink}
      />
      <YesNo
        legend="Kemarin makan permen, cokelat, es krim, kue manis, keripik, gorengan, atau mi instan?"
        name="unhealthyFood"
        error={fieldErrors.unhealthyFood}
      />
      <YesNo
        legend="Dalam sebulan terakhir, pernah kehabisan makanan atau uang untuk makan?"
        name="foodInsecure"
        error={fieldErrors.foodInsecure}
      />
      <YesNo legend="Anak sakit dalam 2 minggu terakhir?" name="recentIllness" error={fieldErrors.recentIllness} />
      <div className="flex flex-wrap justify-end gap-3">
        <ButtonLink variant="secondary" href={`/kader/anak/${childId}`}>
          Kembali
        </ButtonLink>
        <SubmitButton>Simpan &amp; lihat rekomendasi</SubmitButton>
      </div>
    </form>
  );
}
