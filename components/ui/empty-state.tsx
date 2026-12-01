import type { ReactNode } from "react";

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-border-default bg-bg-surface p-8 text-center">
      <p className="type-title">{title}</p>
      {body && <p className="type-body text-text-secondary">{body}</p>}
      {action}
    </div>
  );
}

export function LoadingState() {
  return (
    <div role="status" className="p-8 text-center type-body text-text-secondary">
      Memuat data…
    </div>
  );
}
