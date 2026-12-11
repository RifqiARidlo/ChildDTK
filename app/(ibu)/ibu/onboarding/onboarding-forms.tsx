"use client";

import { useActionState } from "react";
import { onboardChild, onboardPregnancy } from "@/app/(ibu)/ibu/actions";
import { Notice } from "@/components/ui/card";
import { ChipInput } from "@/components/ui/chip";
import { TextField } from "@/components/ui/field";
import { PretermField } from "@/components/ui/preterm-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

export function ChildForm({ maxDate }: { maxDate: string }) {
  const [state, action] = useActionState(onboardChild, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-4" key={JSON.stringify(values)}>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <TextField label="Nama panggilan anak" name="name" defaultValue={values.name} error={fieldErrors.name} />
      <fieldset>
        <legend className="mb-2 type-label">Jenis kelamin</legend>
        <div className="flex gap-2">
          <ChipInput type="radio" name="sex" value="L" defaultChecked={values.sex === "L"}>
            Laki-laki
          </ChipInput>
          <ChipInput type="radio" name="sex" value="P" defaultChecked={values.sex === "P"}>
            Perempuan
          </ChipInput>
        </div>
        {fieldErrors.sex && <p className="mt-2 type-small text-status-bahaya-fg">{fieldErrors.sex}</p>}
      </fieldset>
      <TextField
        label="Tanggal lahir anak"
        name="birthDate"
        type="date"
        max={maxDate}
        defaultValue={values.birthDate}
        error={fieldErrors.birthDate}
      />
      <PretermField defaultValue={values.preterm} error={fieldErrors.preterm} audience="ibu" />
      <SubmitButton>Simpan dan mulai</SubmitButton>
    </form>
  );
}

export function PregnancyForm({ maxDate }: { maxDate: string }) {
  const [state, action] = useActionState(onboardPregnancy, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-4" key={JSON.stringify(values)}>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <TextField
        label="Hari pertama haid terakhir (HPHT)"
        name="lmpDate"
        type="date"
        max={maxDate}
        defaultValue={values.lmpDate}
        error={fieldErrors.lmpDate}
        helper="Dipakai untuk menghitung usia kehamilan. Tanya bidan bila ragu."
      />
      <SubmitButton>Simpan dan mulai</SubmitButton>
    </form>
  );
}
