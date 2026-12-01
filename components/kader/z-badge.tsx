import { StatusBadge } from "@/components/ui/status-badge";
import type { Indicator, StatusLevel } from "@/config/clinical-rules";
import type { Measurement } from "@/lib/db/queries/kader";
import { classify } from "@/lib/domain/classify";
import { formatZ } from "@/lib/domain/format";

export function zOf(m: Measurement, indicator: Indicator): number | null {
  return { lhfa: m.zLhfa, wfa: m.zWfa, wflh: m.zWflh }[indicator];
}

/** Kategori + nilai z, tidak pernah warna saja. */
export function ZBadge({ measurement, indicator }: { measurement: Measurement | null; indicator: Indicator }) {
  const z = measurement ? zOf(measurement, indicator) : null;
  if (!measurement || z === null) {
    return <span className="type-small text-text-secondary">{measurement ? "Belum dihitung" : "Belum diukur"}</span>;
  }
  const band = classify(indicator, z);
  return (
    <span className="whitespace-nowrap">
      <StatusBadge status={band.status as StatusLevel}>
        {band.label} · {formatZ(z)}
      </StatusBadge>
    </span>
  );
}
