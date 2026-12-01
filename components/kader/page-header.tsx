import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">{title}</h1>
        {subtitle && <p className="type-small text-text-secondary">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
