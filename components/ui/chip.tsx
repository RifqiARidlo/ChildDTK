import { Check } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ChipState = "default" | "selected" | "done";
export type ChipSize = "interactive" | "compact";

const STATE: Record<ChipState, string> = {
  default: "border border-border-default bg-bg-surface text-text-primary",
  selected: "border-thick border-border-brand bg-bg-subtle text-action-primary",
  done: "bg-status-normal-bg text-status-normal-fg",
};

const SIZE: Record<ChipSize, string> = {
  interactive: "min-h-12 px-4 type-label",
  compact: "min-h-8 px-3 type-small",
};

export function chipClass(state: ChipState = "default", size: ChipSize = "interactive"): string {
  return `inline-flex items-center justify-center gap-1.5 rounded-full ${STATE[state]} ${SIZE[size]}`;
}

function Content({ state, children }: { state: ChipState; children: ReactNode }) {
  return (
    <>
      {state === "done" && <Check aria-hidden className="size-4" />}
      {children}
    </>
  );
}

type ChipProps = { state?: ChipState; size?: ChipSize; children: ReactNode };

/** Tampilan saja. */
export function Chip({ state = "default", size = "compact", children }: ChipProps) {
  return (
    <span className={chipClass(state, size)}>
      <Content state={state}>{children}</Content>
    </span>
  );
}

export function ChipButton({
  state = "default",
  size = "interactive",
  children,
  ...props
}: ChipProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type="button" className={chipClass(state, size)} {...props}>
      <Content state={state}>{children}</Content>
    </button>
  );
}

/** Chip filter berupa tautan. Ukuran compact tetap punya area sentuh 48 px. */
export function ChipLink({
  selected = false,
  size = "interactive",
  children,
  href,
}: {
  selected?: boolean;
  size?: ChipSize;
  children: ReactNode;
  href: string;
}) {
  const visual = chipClass(selected ? "selected" : "default", size);
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={selected ? "true" : undefined}
      className={size === "compact" ? "inline-flex py-2" : "inline-flex"}
    >
      <span className={visual}>{children}</span>
    </Link>
  );
}

/** Radio atau checkbox berbentuk chip interaktif. */
export function ChipInput({
  children,
  ...props
}: Omit<ComponentProps<"input">, "className" | "children"> & { children: ReactNode }) {
  return (
    <label className="inline-flex cursor-pointer">
      <input className="peer sr-only" {...props} />
      <span className="inline-flex min-h-12 items-center rounded-full border border-border-default bg-bg-surface px-4 type-label text-text-primary peer-checked:border-border-brand peer-checked:bg-bg-subtle peer-checked:text-action-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-brand peer-disabled:opacity-40">
        {children}
      </span>
    </label>
  );
}
