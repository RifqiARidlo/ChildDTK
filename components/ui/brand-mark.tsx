import { Sprout } from "lucide-react";

/** Logo SapaTumbuh: tunas di kotak merek. Dekoratif; nama aplikasi selalu ditulis di sebelahnya. */
export function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-12 rounded-md" : "size-8 rounded-sm";
  const icon = size === "lg" ? "size-7" : "size-5";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-action-primary ${box}`}>
      <Sprout className={`${icon} text-text-on-primary`} strokeWidth={2.25} />
    </span>
  );
}
