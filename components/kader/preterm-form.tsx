"use client";

import { useActionState } from "react";
import { setChildPreterm } from "@/app/(kader)/kader/actions";
import { Card, Notice } from "@/components/ui/card";
import { PretermField } from "@/components/ui/preterm-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

/** Untuk anak lama yang belum punya jawaban prematur (D-042). */
export function PretermForm({ childId }: { childId: string }) {
  const [state, action] = useActionState(setChildPreterm, EMPTY_STATE);
  return (
    <Card className="p-4">
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="childId" value={childId} />
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <PretermField error={state.fieldErrors?.preterm} />
        <SubmitButton className="self-start">Simpan jawaban</SubmitButton>
      </form>
    </Card>
  );
}
