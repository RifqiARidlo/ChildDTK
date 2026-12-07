/** Inisial nama sebagai penanda visual. Dekoratif: nama selalu tertulis di sebelahnya. */
export function Avatar({ name, sex }: { name: string; sex?: "L" | "P" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const tone = sex === "P" ? "bg-bg-warm text-status-risiko-fg" : sex === "L" ? "bg-status-info-bg text-status-info-fg" : "bg-bg-subtle text-action-primary";
  return (
    <span aria-hidden className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full type-label ${tone}`}>
      {initials}
    </span>
  );
}
