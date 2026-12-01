"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE, type FormState } from "@/lib/form-state";

export function AuthForm({
  action,
  withName = false,
  submitLabel,
}: {
  action: (prev: FormState, data: FormData) => Promise<FormState>;
  withName?: boolean;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, EMPTY_STATE);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      {withName && (
        <TextField
          label="Nama Ibu"
          name="fullName"
          autoComplete="name"
          defaultValue={state.values?.fullName}
          error={state.fieldErrors?.fullName}
        />
      )}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <TextField
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete={withName ? "new-password" : "current-password"}
        helper="Minimal 8 karakter"
        error={state.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Memproses…">{submitLabel}</SubmitButton>
    </form>
  );
}
