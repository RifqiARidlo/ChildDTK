import { Bean, Beef, Carrot, Drumstick, Egg, Fish, Leaf, Shrimp, Wheat } from "lucide-react";
import type { RecipeIcon } from "@/lib/recipe-visual";

const ICONS = { fish: Fish, shrimp: Shrimp, drumstick: Drumstick, beef: Beef, egg: Egg, bean: Bean, carrot: Carrot, leaf: Leaf, wheat: Wheat };

/** Warna menurut bahan utama (hiasan, D-034): ikan/udang laut, unggas/daging plum, telur zaitun, nabati hijau. */
const TONE: Record<RecipeIcon, string> = {
  fish: "bg-bg-sea text-accent-sea",
  shrimp: "bg-bg-sea text-accent-sea",
  drumstick: "bg-bg-plum text-accent-plum",
  beef: "bg-bg-plum text-accent-plum",
  egg: "bg-bg-olive text-accent-olive",
  bean: "bg-bg-subtle text-text-brand",
  carrot: "bg-bg-subtle text-text-brand",
  leaf: "bg-bg-subtle text-text-brand",
  wheat: "bg-bg-warm text-accent-olive",
};

/** Ilustrasi ringan pengganti foto: ikon bahan utama, warna menurut bahan. `animal` tetap untuk pemanggil lama. */
export function RecipeArt({ icon, className = "size-22" }: { icon: RecipeIcon; animal?: boolean; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-md ${TONE[icon]} ${className}`}
    >
      <Icon className="size-1/2" strokeWidth={1.75} />
    </span>
  );
}
