"use client";

import { useActionState } from "react";
import { Notice } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";
import { createAccount, sendPasswordReset, updateAccount } from "./actions";
import type { Role } from "@/lib/db/schema";
import { ROLE_OPTIONS } from "./roles";

type Option = { id: string; name: string };

function PosyanduOptions({ posyandu, lock = false }: { posyandu: Option[]; lock?: boolean }) {
  return (
    <>
      {!lock && <option value="">Tidak ada (ibu/admin)</option>}
      {posyandu.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </>
  );
}

function RoleOptions({ roles }: { roles: readonly Role[] }) {
  return ROLE_OPTIONS.filter((r) => roles.includes(r.value)).map((r) => (
    <option key={r.value} value={r.value}>
      {r.label}
    </option>
  ));
}

export function CreateAccountForm({
  posyandu,
  roles,
  lockPosyandu,
}: {
  posyandu: Option[];
  roles: readonly Role[];
  lockPosyandu: boolean;
}) {
  const [state, action] = useActionState(createAccount, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <form action={action} className="flex flex-col gap-5" key={state.success ?? JSON.stringify(values)}>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <div className="grid gap-5 md:grid-cols-2">
        <TextField label="Nama lengkap" name="fullName" defaultValue={values.fullName} error={fieldErrors.fullName} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="off"
          defaultValue={values.email}
          error={fieldErrors.email}
        />
        <TextField
          label="Kata sandi awal"
          name="password"
          type="password"
          autoComplete="new-password"
          helper="Minimal 8 karakter. Berikan ke pemilik akun secara langsung."
          error={fieldErrors.password}
        />
        <SelectField label="Peran" name="role" defaultValue={values.role ?? "kader"} error={fieldErrors.role}>
          <RoleOptions roles={roles} />
        </SelectField>
        <SelectField
          label="Posyandu"
          name="posyanduId"
          defaultValue={values.posyanduId ?? posyandu[0]?.id ?? ""}
          helper={lockPosyandu ? "Akun baru otomatis masuk Posyandu Anda." : "Wajib untuk kader, bidan, dan akun faskes."}
          error={fieldErrors.posyanduId}
        >
          <PosyanduOptions posyandu={posyandu} lock={lockPosyandu} />
        </SelectField>
      </div>
      <div className="flex justify-end">
        <SubmitButton>Buat akun</SubmitButton>
      </div>
    </form>
  );
}

export function AccountRowForm({
  id,
  name,
  role,
  posyanduId,
  posyandu,
  roles,
  lockPosyandu,
}: {
  id: string;
  name: string;
  role: string;
  posyanduId: string | null;
  posyandu: Option[];
  roles: readonly Role[];
  lockPosyandu: boolean;
}) {
  const [state, action] = useActionState(updateAccount, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-wrap items-start gap-3">
      <input type="hidden" name="id" value={id} />
      <div className="min-w-36">
        <SelectField
          id={`role-${id}`}
          hideLabel
          label={`Peran ${name}`}
          name="role"
          defaultValue={role}
        >
          <RoleOptions roles={roles} />
        </SelectField>
      </div>
      <div className="min-w-48">
        <SelectField
          id={`posyandu-${id}`}
          hideLabel
          label={`Posyandu ${name}`}
          name="posyanduId"
          defaultValue={posyanduId ?? ""}
        >
          <PosyanduOptions posyandu={posyandu} lock={lockPosyandu} />
        </SelectField>
      </div>
      <SubmitButton variant="secondary">Simpan</SubmitButton>
      {state.error && <p className="w-full type-small text-status-bahaya-fg" role="alert">{state.error}</p>}
      {state.success && <p className="w-full type-small text-status-normal-fg" role="status">{state.success}</p>}
    </form>
  );
}

export function ResetLinkForm({ id, name }: { id: string; name: string }) {
  const [state, action] = useActionState(sendPasswordReset, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="ghost" pendingLabel="Mengirim…" className="px-3">
        Kirim tautan atur sandi<span className="sr-only"> untuk {name}</span>
      </SubmitButton>
      {state.error && <p className="type-small text-status-bahaya-fg" role="alert">{state.error}</p>}
      {state.success && <p className="type-small text-status-normal-fg" role="status">{state.success}</p>}
    </form>
  );
}
