"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";
import { createPosyandu } from "./actions";

export function PosyanduForm() {
  const [state, action] = useActionState(createPosyandu, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} key={state.success ?? JSON.stringify(values)} className="flex flex-col gap-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <div className="grid gap-4 md:grid-cols-3">
        <TextField label="Nama Posyandu/faskes" name="name" defaultValue={values.name} error={fieldErrors.name} />
        <TextField label="Desa/kelurahan" name="village" defaultValue={values.village} error={fieldErrors.village} />
        <TextField label="Puskesmas" name="puskesmas" defaultValue={values.puskesmas} error={fieldErrors.puskesmas} />
      </div>
      <div className="flex justify-end">
        <SubmitButton>Tambah Posyandu</SubmitButton>
      </div>
    </form>
  );
}
