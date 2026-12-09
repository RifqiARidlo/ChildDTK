import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-action-primary text-text-on-primary hover:bg-action-primary-hover",
  secondary: "border-thick border-border-brand bg-bg-surface text-action-primary hover:bg-bg-subtle",
  ghost: "text-action-primary hover:bg-bg-subtle",
  danger: "border-thick border-status-bahaya-fg bg-bg-surface text-status-bahaya-fg hover:bg-status-bahaya-bg",
};

/** `pill`: sudut penuh dan sedikit lebih pendek, untuk tombol di dalam wadah berbentuk pil (navbar). */
export function buttonClass(variant: ButtonVariant = "primary", className = "", pill = false): string {
  const shape = pill ? "min-h-11 rounded-full" : "min-h-12 rounded-sm";
  return `inline-flex ${shape} items-center justify-center gap-2 px-5 py-2 text-center type-body-strong disabled:opacity-40 ${VARIANT[variant]} ${className}`;
}

export function Button({
  variant,
  className,
  type = "button",
  pill = false,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; pill?: boolean }) {
  return <button type={type} className={buttonClass(variant, className, pill)} {...props} />;
}

export function ButtonLink({
  variant,
  className,
  pill = false,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; className?: string; pill?: boolean }) {
  return <Link className={buttonClass(variant, className, pill)} {...props} />;
}
