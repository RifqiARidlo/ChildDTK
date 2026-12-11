import { Siren, TriangleAlert } from "lucide-react";
import { alertDisplay, alertTier, TIER_LABEL, type AlertTier } from "@/lib/domain/ews";
import { ProvisionalBadge } from "./status-badge";

/** D-042: merah = perlu tata laksana/rujukan, kuning = peringatan (pemantauan/edukasi). Warna selalu disertai teks. */
const TIER: Record<AlertTier, { box: string; title: string; chip: string }> = {
  rujukan: {
    box: "border-status-bahaya-fg bg-status-bahaya-bg",
    title: "text-status-bahaya-fg",
    chip: "bg-status-bahaya-fg text-text-on-primary",
  },
  peringatan: {
    box: "border-status-waspada-fg bg-status-waspada-bg",
    title: "text-status-waspada-fg",
    chip: "bg-status-waspada-fg text-text-on-primary",
  },
};

export function AlertCard({
  ruleCode,
  title,
  reason,
  action,
  provisional = false,
}: {
  ruleCode: string;
  title: string;
  reason: string;
  action: string;
  provisional?: boolean;
}) {
  const tier = alertTier(ruleCode);
  const shown = alertDisplay({ ruleCode, title, recommendation: action });
  const style = TIER[tier];
  const Icon = tier === "rujukan" ? Siren : TriangleAlert;
  return (
    <div className={`flex flex-col items-start gap-2 rounded-md border-l-4 py-4 pr-4 pl-5 ${style.box}`}>
      <span className={`rounded-full px-2.5 py-0.5 type-caption ${style.chip}`}>{TIER_LABEL[tier]}</span>
      <p className={`flex items-center gap-2 type-body-strong ${style.title}`}>
        <Icon aria-hidden className="size-5 shrink-0" />
        {shown.title}
      </p>
      <p className="type-small">{reason}</p>
      <p className="type-label">{shown.recommendation}</p>
      {provisional && <ProvisionalBadge>Ambang sementara · belum tervalidasi</ProvisionalBadge>}
    </div>
  );
}
