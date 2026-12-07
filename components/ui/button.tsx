import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-action-primary text-text-on-primary hover:bg-action-primary-hover",
  secondary: "border-thick border-border-brand bg-bg-surface text-action-primary hover:bg-bg-subtle",
  ghost: "text-action-primary hover:bg-bg-subtle",
  danger: "border-thick border-status-bahaya-fg bg-bg-surface text-status-bahaya-fg hover:bg-status-bahaya-bg",
};

export function buttonClass(variant: ButtonVariant = "primary", className = ""): string {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 py-2 text-center type-body-strong disabled:opacity-40 ${VARIANT[variant]} ${className}`;
}

export function Button({
  variant,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; className?: string }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
