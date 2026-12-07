import type { ComponentProps, ReactNode } from "react";

const CONTROL =
  "min-h-12 w-full rounded-sm bg-bg-surface px-4 type-body text-text-primary placeholder:text-text-secondary";

function borderClass(error?: string) {
  return error ? "border-2 border-status-bahaya-fg" : "border border-border-strong";
}

function Helper({ id, error, helper }: { id: string; error?: string; helper?: ReactNode }) {
  if (error)
    return (
      <p id={id} role="alert" className="type-small text-status-bahaya-fg">
        {error}
      </p>
    );
  return helper ? (
    <p id={id} className="type-small text-text-secondary">
      {helper}
    </p>
  ) : null;
}

type FieldProps = { label: string; name: string; error?: string; helper?: ReactNode };

export function TextField({ label, name, error, helper, id = name, ...props }: FieldProps & ComponentProps<"input">) {
  const describedBy = `${id}-help`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="type-label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`${CONTROL} ${borderClass(error)}`}
        {...props}
      />
      <Helper id={describedBy} error={error} helper={helper} />
    </div>
  );
}

export function SelectField({
  label,
  name,
  error,
  helper,
  children,
  id,
  hideLabel = false,
  ...props
}: FieldProps & { hideLabel?: boolean } & ComponentProps<"select">) {
  // `id` dipakai bila nama yang sama muncul berkali-kali di satu halaman (mis. per baris tabel).
  const fieldId = id ?? name;
  const describedBy = `${fieldId}-help`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className={hideLabel ? "sr-only" : "type-label"}>
        {label}
      </label>
      <select
        id={fieldId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`${CONTROL} ${borderClass(error)}`}
        {...props}
      >
        {children}
      </select>
      <Helper id={describedBy} error={error} helper={helper} />
    </div>
  );
}

/** Input pengukuran: keyboard angka, satuan selalu terlihat, koma desimal di UI. */
export function InputNumber({
  label,
  name,
  unit,
  error,
  helper,
  ...props
}: FieldProps & { unit: string } & ComponentProps<"input">) {
  const describedBy = `${name}-help`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="type-label">
        {label}
      </label>
      <div className={`flex min-h-14 items-center gap-2 rounded-sm bg-bg-surface px-4 ${borderClass(error)}`}>
        <input
          id={name}
          name={name}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="min-h-12 w-full min-w-0 flex-1 bg-transparent type-title placeholder:text-text-secondary"
          {...props}
        />
        <span className="type-body text-text-secondary">{unit}</span>
      </div>
      <Helper id={describedBy} error={error} helper={helper} />
    </div>
  );
}
