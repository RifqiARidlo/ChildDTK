import { StatusBadge } from "@/components/ui/status-badge";
import type { Indicator } from "@/config/clinical-rules";
import type { Measurement } from "@/lib/db/queries/kader";
import { classify } from "@/lib/domain/classify";
import { formatZ } from "@/lib/domain/format";
import { STANDING_FROM_DAY } from "@/lib/domain/zscore";

/** Bahasa sehari-hari untuk ibu; label klinis tetap ditampilkan bersama nilai z (CLAUDE.md aturan 6). */
const PLAIN: Record<Indicator, (height: boolean) => string> = {
  lhfa: (height) => (height ? "Tinggi badan sesuai umur" : "Panjang badan sesuai umur"),
  wfa: () => "Berat badan sesuai umur",
  wflh: (height) => (height ? "Berat badan sesuai tinggi" : "Berat badan sesuai panjang"),
};

const INDICATORS: Indicator[] = ["lhfa", "wfa", "wflh"];

export function GrowthSummary({ measurement }: { measurement: Measurement }) {
  const height = measurement.ageDays >= STANDING_FROM_DAY;
  const z = { lhfa: measurement.zLhfa, wfa: measurement.zWfa, wflh: measurement.zWflh };
  return (
    <ul className="flex flex-col divide-y divide-border-default">
      {INDICATORS.map((key) => {
        const value = z[key];
        const band = value === null ? null : classify(key, value);
        return (
          <li key={key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="type-body">{PLAIN[key](height)}</span>
            {band && value !== null ? (
              <StatusBadge status={band.status}>
                {band.label} · {formatZ(value)}
              </StatusBadge>
            ) : (
              <span className="type-small text-text-secondary">Belum dihitung</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
