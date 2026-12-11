"use client";

import { useActionState } from "react";
import { addChild } from "@/app/(kader)/kader/actions";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { ChipInput } from "@/components/ui/chip";
import { SelectField, TextField } from "@/components/ui/field";
import { PretermField } from "@/components/ui/preterm-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

export function ChildForm({ maxDate, posyandu }: { maxDate: string; posyandu: { id: string; name: string }[] }) {
  const [state, action] = useActionState(addChild, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-5" key={JSON.stringify(values)}>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <TextField label="Nama anak" name="name" defaultValue={values.name} error={fieldErrors.name} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 type-label">Jenis kelamin</legend>
        <div className="flex gap-2">
          <ChipInput type="radio" name="sex" value="L" defaultChecked={values.sex === "L"}>
            Laki-laki
          </ChipInput>
          <ChipInput type="radio" name="sex" value="P" defaultChecked={values.sex === "P"}>
            Perempuan
          </ChipInput>
        </div>
        {fieldErrors.sex && <p className="type-small text-status-bahaya-fg">{fieldErrors.sex}</p>}
      </fieldset>
      <TextField
        label="Tanggal lahir"
        name="birthDate"
        type="date"
        max={maxDate}
        defaultValue={values.birthDate}
        error={fieldErrors.birthDate}
      />
      <PretermField defaultValue={values.preterm} error={fieldErrors.preterm} />
      <TextField label="Nama ibu" name="motherName" defaultValue={values.motherName} error={fieldErrors.motherName} />
      <SelectField label="Posyandu" name="posyanduId" defaultValue={values.posyanduId} error={fieldErrors.posyanduId}>
        {posyandu.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </SelectField>
      <div className="flex justify-end gap-3">
        <ButtonLink variant="secondary" href="/kader/anak">
          Batal
        </ButtonLink>
        <SubmitButton>Simpan</SubmitButton>
      </div>
    </form>
  );
}
