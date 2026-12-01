"use client";

import { useActionState } from "react";
import { linkPregnancyToChild, saveAncVisit } from "@/app/(kader)/kader/actions";
import { Notice } from "@/components/ui/card";
import { InputNumber, SelectField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { EMPTY_STATE } from "@/lib/form-state";

type Values = { heightCm: string; muacCm: string; hbGdl: string; intervalMonths: string };

export function AncForm({
  pregnancyId,
  weeks,
  lmp,
  age,
  firstPregnancy,
  initial,
}: {
  pregnancyId: string;
  weeks: string;
  lmp: string;
  age: string;
  firstPregnancy: boolean;
  initial: Values;
}) {
  const [state, action] = useActionState(saveAncVisit, EMPTY_STATE);
  const { fieldErrors = {} } = state;
  const values = { ...initial, ...state.values };
  return (
    <form action={action} className="flex flex-col gap-5" key={JSON.stringify(values)}>
      <input type="hidden" name="pregnancyId" value={pregnancyId} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <InputNumber
          label="Usia kehamilan"
          name="weeks"
          unit="minggu"
          defaultValue={weeks}
          readOnly
          helper={`Dari HPHT ${lmp}`}
        />
        <InputNumber
          label="Tinggi badan ibu"
          name="heightCm"
          unit="cm"
          defaultValue={values.heightCm}
          error={fieldErrors.heightCm}
          helper="Cukup diukur sekali"
        />
        <InputNumber
          label="LILA"
          name="muacCm"
          unit="cm"
          defaultValue={values.muacCm}
          error={fieldErrors.muacCm}
          helper="Lingkar lengan atas kiri"
        />
        <InputNumber
          label="Hb"
          name="hbGdl"
          unit="g/dL"
          defaultValue={values.hbGdl}
          error={fieldErrors.hbGdl}
          helper="Hasil lab hari ini"
        />
        <InputNumber
          label="Usia ibu"
          name="age"
          unit="tahun"
          defaultValue={age}
          readOnly
          helper={age ? "Otomatis dari tanggal lahir" : "Tanggal lahir ibu belum diisi"}
        />
        <InputNumber
          label="Jarak dari kehamilan sebelumnya"
          name="intervalMonths"
          unit="bulan"
          placeholder="—"
          defaultValue={values.intervalMonths}
          readOnly={firstPregnancy}
          error={fieldErrors.intervalMonths}
          helper={firstPregnancy ? "Tidak berlaku untuk kehamilan pertama" : "Kosongkan bila kehamilan pertama"}
        />
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <SubmitButton variant="secondary" name="intent" value="draft">
          Simpan draf
        </SubmitButton>
        <SubmitButton name="intent" value="score" pendingLabel="Menghitung…">
          Simpan &amp; hitung skor
        </SubmitButton>
      </div>
    </form>
  );
}

export function LinkChildForm({
  pregnancyId,
  candidates,
}: {
  pregnancyId: string;
  candidates: { id: string; label: string }[];
}) {
  const [state, action] = useActionState(linkPregnancyToChild, EMPTY_STATE);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="pregnancyId" value={pregnancyId} />
      <SelectField label="Anak" name="childId" error={state.error} defaultValue="">
        <option value="">Pilih anak</option>
        {candidates.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </SelectField>
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <SubmitButton variant="secondary">Tautkan</SubmitButton>
    </form>
  );
}
