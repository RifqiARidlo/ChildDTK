"use client";

import { Link2, Link2Off } from "lucide-react";
import { useActionState } from "react";
import { linkChildToMother, unlinkChildFromMother } from "@/app/(kader)/kader/actions";
import { Card, Notice } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

type Linked = { fullName: string; email: string | null } | null;

/** Menautkan anak ke akun ibu (kader/bidan), supaya hasil ukur tampil di aplikasi ibu. */
export function LinkMotherCard({ childId, linked }: { childId: string; linked: Linked }) {
  const [state, link] = useActionState(linkChildToMother, EMPTY_STATE);
  const [unlinkState, unlink] = useActionState(unlinkChildFromMother, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <Card className="flex flex-col gap-3 p-4 lg:p-5">
      <h2 className="flex items-center gap-2 type-title">
        <Link2 aria-hidden className="size-5 text-text-brand" />
        Akun ibu di aplikasi
      </h2>
      {state.success && <Notice tone="success">{state.success}</Notice>}
      {unlinkState.success && <Notice tone="success">{unlinkState.success}</Notice>}
      {(state.error ?? unlinkState.error) && <Notice tone="error">{state.error ?? unlinkState.error}</Notice>}
      {linked ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="type-body">
            Tertaut ke <strong>{linked.fullName}</strong>
            {linked.email && <span className="text-text-secondary"> ({linked.email})</span>}. Hasil ukur tampil di
            aplikasi ibu.
          </p>
          <form action={unlink}>
            <input type="hidden" name="childId" value={childId} />
            <SubmitButton variant="ghost" pendingLabel="Melepas…">
              <Link2Off aria-hidden className="size-5" />
              Lepas tautan
            </SubmitButton>
          </form>
        </div>
      ) : (
        <form action={link} key={JSON.stringify(values)} className="flex flex-col gap-3">
          <p className="type-small text-text-secondary">
            Belum tertaut. Tulis email yang dipakai ibu untuk masuk SapaTumbuh supaya hasil ukur anak ini tampil di
            aplikasinya.
          </p>
          <input type="hidden" name="childId" value={childId} />
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-60 flex-1">
              <TextField
                label="Email akun ibu"
                name="email"
                type="email"
                autoComplete="off"
                defaultValue={values.email}
                error={fieldErrors.email}
              />
            </div>
            <SubmitButton variant="secondary" pendingLabel="Menautkan…">
              Tautkan
            </SubmitButton>
          </div>
        </form>
      )}
    </Card>
  );
}
