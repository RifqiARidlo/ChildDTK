"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";
import { changePassword, requestPasswordReset, setNewPassword } from "./actions";

export function ResetRequestForm() {
  const [state, action] = useActionState(requestPasswordReset, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <TextField
        label="Email akun"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <SubmitButton pendingLabel="Mengirim…">Kirim tautan</SubmitButton>
    </form>
  );
}

function NewPasswordFields({ errors }: { errors: Record<string, string> }) {
  return (
    <>
      <TextField
        label="Kata sandi baru"
        name="password"
        type="password"
        autoComplete="new-password"
        helper="Minimal 8 karakter"
        error={errors.password}
      />
      <TextField label="Ulangi kata sandi baru" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
    </>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState(setNewPassword, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <NewPasswordFields errors={state.fieldErrors ?? {}} />
      <SubmitButton pendingLabel="Menyimpan…">Simpan kata sandi</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, EMPTY_STATE);
  return (
    <form action={action} key={state.success ?? "form"} className="flex flex-col gap-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <TextField
        label="Kata sandi sekarang"
        name="current"
        type="password"
        autoComplete="current-password"
        error={state.fieldErrors?.current}
      />
      <NewPasswordFields errors={state.fieldErrors ?? {}} />
      <SubmitButton pendingLabel="Menyimpan…">Ganti kata sandi</SubmitButton>
    </form>
  );
}
