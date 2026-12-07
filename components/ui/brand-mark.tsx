import Image from "next/image";
import logo from "@/public/logo.png";

/**
 * Logo SapaTumbuh (ibu menggendong anak dengan daun). Tile terang supaya tetap terbaca di latar hijau.
 * Dekoratif; nama aplikasi selalu ditulis di sebelahnya.
 */
export function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-14 rounded-md p-1" : "size-10 rounded-sm p-0.5";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-bg-surface ${box}`}>
      <Image src={logo} alt="" sizes={size === "lg" ? "56px" : "40px"} className="size-full object-contain" priority />
    </span>
  );
}
