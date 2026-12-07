/** Inisial nama sebagai penanda visual. Dekoratif: nama selalu tertulis di sebelahnya. */
export function Avatar({ name, sex }: { name: string; sex?: "L" | "P" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  // Warna hiasan saja (bukan warna status gizi).
  const tone = sex === "P" ? "bg-bg-plum text-accent-plum" : sex === "L" ? "bg-bg-sea text-accent-sea" : "bg-bg-subtle text-text-brand";
  return (
    <span aria-hidden className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full type-label ${tone}`}>
      {initials}
    </span>
  );
}
