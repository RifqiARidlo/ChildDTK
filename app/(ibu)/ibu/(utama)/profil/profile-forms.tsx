"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";
import { cancelConnection, leavePosyandu, requestConnection } from "./actions";

export function ConnectForm({ posyandu }: { posyandu: { id: string; label: string }[] }) {
  const [state, action] = useActionState(requestConnection, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  if (state.success) return <Notice tone="success">{state.success}</Notice>;
  return (
    <form action={action} className="flex flex-col gap-3">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SelectField
        label="Posyandu/faskes tujuan"
        name="posyanduId"
        defaultValue={values.posyanduId ?? ""}
        error={fieldErrors.posyanduId}
      >
        <option value="" disabled>
          Pilih Posyandu
        </option>
        {posyandu.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Catatan untuk petugas (boleh kosong)"
        name="note"
        defaultValue={values.note}
        helper="Mis. alamat RT/RW atau nama kader yang Ibu kenal. Maks. 200 karakter."
        error={fieldErrors.note}
      />
      <SubmitButton pendingLabel="Mengirim…">Kirim permintaan</SubmitButton>
    </form>
  );
}

export function CancelRequestForm({ id }: { id: string }) {
  const [state, action] = useActionState(cancelConnection, EMPTY_STATE);
  if (state.success) return <Notice tone="success">{state.success}</Notice>;
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SubmitButton variant="secondary" pendingLabel="Membatalkan…">
        Batalkan permintaan
      </SubmitButton>
    </form>
  );
}

export function LeaveForm() {
  const [state, action] = useActionState(leavePosyandu, EMPTY_STATE);
  if (state.success) return <Notice tone="success">{state.success}</Notice>;
  return (
    <details className="rounded-md border border-border-default">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 type-small text-text-secondary">
        Putuskan hubungan dengan Posyandu
      </summary>
      <form action={action} className="flex flex-col gap-2 px-3 pb-3">
        <p className="type-small">
          Akun Ibu kembali mandiri. Data anak yang sudah dicatat Posyandu tetap tersimpan di Posyandu.
        </p>
        <SubmitButton variant="danger" pendingLabel="Memproses…">
          Ya, putuskan
        </SubmitButton>
      </form>
    </details>
  );
}
