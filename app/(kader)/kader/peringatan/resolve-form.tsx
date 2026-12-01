"use client";

import { useActionState, useState } from "react";
import { resolveAlert } from "@/app/(kader)/kader/actions";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

export function ResolveForm({ alertId, childName }: { alertId: string; childName: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(resolveAlert, EMPTY_STATE);
  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        Tandai ditindaklanjuti<span className="sr-only"> {childName}</span>
      </Button>
    );
  }
  const error = state.fieldErrors?.note ?? state.error;
  const noteId = `note-${alertId}`;
  return (
    <form action={action} className="flex w-full flex-col gap-2">
      <input type="hidden" name="alertId" value={alertId} />
      <label htmlFor={noteId} className="type-label">
        Catatan tindakan
      </label>
      <textarea
        id={noteId}
        name="note"
        required
        rows={3}
        maxLength={500}
        autoFocus
        defaultValue={state.values?.note}
        aria-invalid={Boolean(error)}
        className="w-full rounded-sm border border-border-strong bg-bg-surface p-3 type-body"
      />
      {error && (
        <p role="alert" className="type-small text-status-bahaya-fg">
          {error}
        </p>
      )}
      <SubmitButton>Simpan</SubmitButton>
      <Button variant="ghost" onClick={() => setOpen(false)}>
        Batal
      </Button>
    </form>
  );
}
