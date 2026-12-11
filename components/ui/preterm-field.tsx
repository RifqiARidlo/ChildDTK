"use client";

import { useState } from "react";
import { ChipInput } from "./chip";
import { PretermNotice } from "./preterm-notice";

/** Pertanyaan skrining "Apakah anak lahir prematur?" (D-042); catatan Sp.A muncul langsung bila "Ya". */
export function PretermField({
  defaultValue,
  error,
  audience = "kader",
}: {
  defaultValue?: string;
  error?: string;
  audience?: "kader" | "ibu";
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 type-label">Apakah anak lahir prematur?</legend>
      <p className="type-small text-text-secondary">Prematur = lahir sebelum usia kehamilan 37 minggu.</p>
      <div className="flex gap-2">
        {(
          [
            ["ya", "Ya"],
            ["tidak", "Tidak"],
          ] as const
        ).map(([v, label]) => (
          <ChipInput
            key={v}
            type="radio"
            name="preterm"
            value={v}
            defaultChecked={value === v}
            onChange={() => setValue(v)}
          >
            {label}
          </ChipInput>
        ))}
      </div>
      {error && <p className="type-small text-status-bahaya-fg">{error}</p>}
      {value === "ya" && <PretermNotice audience={audience} />}
    </fieldset>
  );
}
