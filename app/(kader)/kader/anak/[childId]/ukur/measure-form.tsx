"use client";

import { useActionState, useState } from "react";
import { saveMeasurement } from "@/app/(kader)/kader/actions";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { ChipInput } from "@/components/ui/chip";
import { InputNumber } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

type Position = "recumbent" | "standing";

export function MeasureForm({
  childId,
  standing,
  initial,
}: {
  childId: string;
  standing: boolean;
  initial: { weightKg: string; lengthHeightCm: string; position?: Position };
}) {
  const [state, action] = useActionState(saveMeasurement, EMPTY_STATE);
  const recommended: Position = standing ? "standing" : "recumbent";
  const [position, setPosition] = useState<Position>(initial.position ?? recommended);
  const [weight, setWeight] = useState(initial.weightKg);
  const [length, setLength] = useState(initial.lengthHeightCm);
  const { fieldErrors = {} } = state;
  const rule = standing ? "Usia ≥ 24 bln → berdiri" : "Usia < 24 bln → berbaring";

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="childId" value={childId} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <fieldset>
        <legend className="mb-2 type-label">Sumber data</legend>
        <div className="flex flex-wrap gap-2">
          <ChipInput type="radio" name="source" value="manual" defaultChecked>
            Input manual
          </ChipInput>
          <ChipInput type="radio" name="source" value="device" disabled>
            Dari alat ukur (IoT) · segera
          </ChipInput>
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 type-label">Posisi ukur</legend>
        <div className="flex flex-wrap gap-2">
          <ChipInput
            type="radio"
            name="position"
            value="recumbent"
            checked={position === "recumbent"}
            onChange={() => setPosition("recumbent")}
          >
            Berbaring (PB)
          </ChipInput>
          <ChipInput
            type="radio"
            name="position"
            value="standing"
            checked={position === "standing"}
            onChange={() => setPosition("standing")}
          >
            Berdiri (TB)
          </ChipInput>
        </div>
        {position !== recommended && (
          <p className="mt-2 type-small text-status-waspada-fg">
            Posisi tidak sesuai usia. Hasil dikoreksi 0,7 cm sesuai WHO.
          </p>
        )}
      </fieldset>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <InputNumber
          label="Berat badan"
          name="weightKg"
          unit="kg"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          error={fieldErrors.weightKg}
          helper="Pastikan timbangan sudah dikalibrasi"
        />
        <InputNumber
          label={position === "recumbent" ? "Panjang badan" : "Tinggi badan"}
          name="lengthHeightCm"
          unit="cm"
          value={length}
          onChange={(e) => setLength(e.target.value)}
          error={fieldErrors.lengthHeightCm}
          helper={rule}
        />
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <ButtonLink variant="secondary" href={`/kader/anak/${childId}`}>
          Batal
        </ButtonLink>
        <SubmitButton pendingLabel="Menghitung…">Simpan &amp; hitung status</SubmitButton>
      </div>
    </form>
  );
}
