"use client";

import { useRef } from "react";
import { selectChild } from "@/app/(ibu)/ibu/actions";
import { chipClass } from "@/components/ui/chip";

export function ChildPicker({ options, selectedId }: { options: { id: string; label: string }[]; selectedId: string }) {
  const form = useRef<HTMLFormElement>(null);
  const current = options.find((o) => o.id === selectedId);
  if (options.length < 2) return <span className={chipClass("selected", "compact")}>{current?.label}</span>;
  return (
    <form ref={form} action={selectChild} className="py-2">
      <label className="sr-only" htmlFor="childId">
        Pilih anak
      </label>
      <select
        id="childId"
        name="childId"
        key={selectedId}
        defaultValue={selectedId}
        onChange={() => form.current?.requestSubmit()}
        className={chipClass("selected", "interactive")}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </form>
  );
}
