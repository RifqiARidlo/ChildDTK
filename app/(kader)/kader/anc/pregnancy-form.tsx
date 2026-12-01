"use client";

import { useActionState } from "react";
import { addPregnancy } from "@/app/(kader)/kader/actions";
import { Notice } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

export function PregnancyForm({ maxDate, posyandu }: { maxDate: string; posyandu: { id: string; name: string }[] }) {
  const [state, action] = useActionState(addPregnancy, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-4" key={JSON.stringify(values)}>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <TextField label="Nama ibu" name="motherName" defaultValue={values.motherName} error={fieldErrors.motherName} />
      <TextField
        label="Tanggal lahir ibu"
        name="motherBirthDate"
        type="date"
        max={maxDate}
        defaultValue={values.motherBirthDate}
        error={fieldErrors.motherBirthDate}
      />
      <TextField
        label="HPHT"
        name="lmpDate"
        type="date"
        max={maxDate}
        defaultValue={values.lmpDate}
        error={fieldErrors.lmpDate}
      />
      <TextField
        label="Kehamilan ke-"
        name="gravida"
        type="number"
        min={1}
        defaultValue={values.gravida}
        error={fieldErrors.gravida}
      />
      <SelectField label="Posyandu" name="posyanduId" defaultValue={values.posyanduId} error={fieldErrors.posyanduId}>
        {posyandu.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </SelectField>
      <SubmitButton>Simpan</SubmitButton>
    </form>
  );
}
