import Image from "next/image";
import logo from "@/public/logo.png";

/**
 * Logo SapaTumbuh (ibu menggendong bayi, daun, garis pelukan). Latar transparan; semua tempat logo berlatar terang.
 * Dekoratif; nama aplikasi selalu ditulis di sebelahnya.
 */
export function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-14" : "size-10";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center ${box}`}>
      <Image src={logo} alt="" sizes={size === "lg" ? "56px" : "40px"} className="size-full object-contain" priority />
    </span>
  );
}
