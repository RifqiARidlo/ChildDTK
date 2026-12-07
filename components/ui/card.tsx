import type { ReactNode } from "react";

const TONE = {
  surface: "border border-border-default bg-bg-surface",
  subtle: "bg-bg-subtle",
  warm: "bg-bg-warm",
  sun: "bg-bg-sun",
} as const;

export function Card({
  tone = "surface",
  className = "p-4",
  children,
  id,
  guide,
}: {
  tone?: keyof typeof TONE;
  className?: string;
  children: ReactNode;
  id?: string;
  /** Penanda elemen untuk panduan bertahap (lib/guide.ts). */
  guide?: string;
}) {
  return (
    <section id={id} data-guide={guide} className={`rounded-lg ${TONE[tone]} ${className}`}>
      {children}
    </section>
  );
}

export function Notice({ tone, children }: { tone: "info" | "error" | "success"; children: ReactNode }) {
  const style = {
    info: "bg-status-info-bg text-text-primary",
    error: "bg-status-bahaya-bg text-status-bahaya-fg",
    success: "bg-status-normal-bg text-status-normal-fg",
  }[tone];
  return (
    <p role={tone === "info" ? undefined : "status"} className={`rounded-md p-3 type-small ${style}`}>
      {children}
    </p>
  );
}
