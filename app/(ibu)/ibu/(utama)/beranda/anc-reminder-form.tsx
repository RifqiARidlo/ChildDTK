"use client";

import { useActionState } from "react";
import { addAncReminder } from "@/app/(ibu)/ibu/actions";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

export function AncReminderForm({ minDate }: { minDate: string }) {
  const [state, action] = useActionState(addAncReminder, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <details open={Boolean(state.error)}>
      <summary className="inline-flex min-h-12 items-center type-body-strong text-text-brand">
        + Atur jadwal kontrol
      </summary>
      <form action={action} className="mt-2 flex flex-col gap-3" key={JSON.stringify(values)}>
        {state.success && <Notice tone="success">{state.success}</Notice>}
        <TextField
          label="Tanggal kontrol"
          name="dueOn"
          type="date"
          min={minDate}
          defaultValue={values.dueOn}
          error={fieldErrors.dueOn}
        />
        <TextField
          label="Tempat atau catatan"
          name="label"
          placeholder="Mis. Puskesmas"
          defaultValue={values.label}
          error={fieldErrors.label}
        />
        <SubmitButton variant="secondary">Simpan jadwal</SubmitButton>
      </form>
    </details>
  );
}
