import type { ReactNode } from "react";
import type { StatusLevel } from "@/config/clinical-rules";

const STATUS: Record<StatusLevel, string> = {
  normal: "border-status-normal-fg bg-status-normal-bg text-status-normal-fg",
  waspada: "border-status-waspada-fg bg-status-waspada-bg text-status-waspada-fg",
  risiko: "border-status-risiko-fg bg-status-risiko-bg text-status-risiko-fg",
  bahaya: "border-status-bahaya-fg bg-status-bahaya-bg text-status-bahaya-fg",
  info: "border-status-info-fg bg-status-info-bg text-status-info-fg",
};

export function StatusBadge({ status, children }: { status: StatusLevel; children: ReactNode }) {
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full border px-2.5 type-label ${STATUS[status]}`}>
      {children}
    </span>
  );
}

/** Label wajib untuk ambang yang belum diputuskan (CLAUDE.md aturan 3). */
export function ProvisionalBadge({ children = "Ambang sementara" }: { children?: ReactNode }) {
  return <StatusBadge status="info">{children}</StatusBadge>;
}
