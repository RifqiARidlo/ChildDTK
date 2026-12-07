"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";
import { archiveChild } from "@/app/(kader)/kader/actions";
import { purgeChild, restoreChild } from "@/app/(kader)/kader/arsip/actions";
import { Notice } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ARCHIVE_REASONS } from "@/lib/domain/archive";
import { EMPTY_STATE } from "@/lib/form-state";

/** Zona hapus di detail anak (kader/bidan/admin). Data masuk arsip; hanya admin yang bisa menghapus permanen. */
export function ArchiveChildForm({ childId, childName }: { childId: string; childName: string }) {
  const [state, action] = useActionState(archiveChild, EMPTY_STATE);
  const { values = {}, fieldErrors = {} } = state;
  return (
    <details className="group rounded-lg border border-border-default bg-bg-surface" open={Boolean(state.error)}>
      <summary className="flex min-h-12 items-center gap-2 px-4 type-label text-status-bahaya-fg">
        <Trash2 aria-hidden className="size-5" />
        Hapus data anak
      </summary>
      <form
        action={action}
        key={JSON.stringify(values)}
        className="flex flex-col gap-4 border-t border-border-default p-4"
      >
        <p className="type-body">
          {childName} akan hilang dari daftar Posyandu, laporan, peringatan, dan dari akun ibunya. Riwayat pengukuran
          disimpan di arsip; hanya admin yang bisa memulihkan atau menghapusnya permanen.
        </p>
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <input type="hidden" name="childId" value={childId} />
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label="Alasan" name="reason" defaultValue={values.reason ?? ""} error={fieldErrors.reason}>
            <option value="" disabled>
              Pilih alasan
            </option>
            {ARCHIVE_REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </SelectField>
          <TextField
            label={`Ketik nama anak: ${childName}`}
            name="confirmName"
            autoComplete="off"
            error={fieldErrors.confirmName}
          />
        </div>
        <SubmitButton variant="danger" className="self-start" pendingLabel="Menghapus…">
          Hapus dari daftar
        </SubmitButton>
      </form>
    </details>
  );
}

export function RestoreChildForm({ childId, childName }: { childId: string; childName: string }) {
  const [state, action] = useActionState(restoreChild, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="childId" value={childId} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      {!state.success && (
        <SubmitButton variant="secondary" pendingLabel="Memulihkan…">
          Pulihkan<span className="sr-only"> {childName}</span>
        </SubmitButton>
      )}
    </form>
  );
}

export function PurgeChildForm({ childId, childName }: { childId: string; childName: string }) {
  const [state, action] = useActionState(purgeChild, EMPTY_STATE);
  if (state.success) return <Notice tone="success">{state.success}</Notice>;
  return (
    <details open={Boolean(state.error)}>
      <summary className="inline-flex min-h-12 items-center gap-2 type-label text-status-bahaya-fg">
        <Trash2 aria-hidden className="size-5" />
        Hapus permanen<span className="sr-only"> {childName}</span>
      </summary>
      <form action={action} className="mt-2 flex flex-col gap-3">
        <p className="type-small">
          Semua pengukuran, peringatan, kuesioner, dan catatan makan {childName} ikut terhapus. Tidak bisa dibatalkan.
        </p>
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <input type="hidden" name="childId" value={childId} />
        <TextField
          label={`Ketik nama anak: ${childName}`}
          name="confirmName"
          id={`konfirmasi-${childId}`}
          autoComplete="off"
          error={state.fieldErrors?.confirmName}
        />
        <SubmitButton variant="danger" className="self-start" pendingLabel="Menghapus…">
          Hapus permanen
        </SubmitButton>
      </form>
    </details>
  );
}
