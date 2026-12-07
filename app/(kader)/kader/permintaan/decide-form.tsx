"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";
import { decideConnection } from "./actions";

export function DecideForm({ id, name }: { id: string; name: string }) {
  const [state, action] = useActionState(decideConnection, EMPTY_STATE);
  if (state.success) {
    return (
      <p role="status" className="type-small text-status-normal-fg">
        {state.success}
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <SubmitButton name="decision" value="accept" pendingLabel="Memproses…">
        Setujui<span className="sr-only"> {name}</span>
      </SubmitButton>
      <SubmitButton name="decision" value="reject" variant="secondary" pendingLabel="Memproses…">
        Tolak<span className="sr-only"> {name}</span>
      </SubmitButton>
      {state.error && (
        <p role="alert" className="w-full type-small text-status-bahaya-fg">
          {state.error}
        </p>
      )}
    </form>
  );
}
