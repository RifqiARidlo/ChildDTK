import { Bean, Beef, Carrot, Drumstick, Egg, Fish, Leaf, Shrimp, Wheat } from "lucide-react";
import type { RecipeIcon } from "@/lib/recipe-visual";

const ICONS = { fish: Fish, shrimp: Shrimp, drumstick: Drumstick, beef: Beef, egg: Egg, bean: Bean, carrot: Carrot, leaf: Leaf, wheat: Wheat };

/** Ilustrasi ringan pengganti foto: ikon bahan utama di latar hangat (hewani) atau hijau muda (nabati). */
export function RecipeArt({ icon, animal, className = "size-22" }: { icon: RecipeIcon; animal: boolean; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-md ${animal ? "bg-bg-plum text-accent-plum" : "bg-bg-subtle text-text-brand"} ${className}`}
    >
      <Icon className="size-1/2" strokeWidth={1.75} />
    </span>
  );
}
