import { TriangleAlert } from "lucide-react";
import type { AlertLevel } from "@/lib/domain/ews";
import { ProvisionalBadge } from "./status-badge";

const LEVEL: Record<AlertLevel, { box: string; title: string }> = {
  waspada: { box: "border-status-waspada-fg bg-status-waspada-bg", title: "text-status-waspada-fg" },
  risiko: { box: "border-status-risiko-fg bg-status-risiko-bg", title: "text-status-risiko-fg" },
  bahaya: { box: "border-status-bahaya-fg bg-status-bahaya-bg", title: "text-status-bahaya-fg" },
};

export function AlertCard({
  level,
  title,
  reason,
  action,
  provisional = false,
}: {
  level: AlertLevel;
  title: string;
  reason: string;
  action: string;
  provisional?: boolean;
}) {
  const style = LEVEL[level];
  return (
    <div className={`flex flex-col items-start gap-2 rounded-md border-l-4 py-4 pr-4 pl-5 ${style.box}`}>
      <p className={`flex items-center gap-2 type-body-strong ${style.title}`}>
        <TriangleAlert aria-hidden className="size-5 shrink-0" />
        {title}
      </p>
      <p className="type-small">{reason}</p>
      <p className="type-label">{action}</p>
      {provisional && <ProvisionalBadge>Ambang sementara · belum tervalidasi</ProvisionalBadge>}
    </div>
  );
}
