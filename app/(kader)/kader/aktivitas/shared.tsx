import { ChipLink } from "@/components/ui/chip";
import { APP_TIME_ZONE } from "@/config/app";

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

export function parseRange(value: string | string[] | undefined): Range {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return RANGES.find((r) => r === n) ?? 7;
}

const dateTime = new Intl.DateTimeFormat("id-ID", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
export const formatDateTime = (d: Date) => dateTime.format(d);

const dayOnly = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
/** `YYYY-MM-DD` (sudah hari lokal) → "Sen, 8 Des". */
export const formatDay = (day: string) => dayOnly.format(new Date(`${day}T00:00:00Z`));

export function RangeChips({ range, base }: { range: Range; base: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Rentang waktu">
      {RANGES.map((r) => (
        <ChipLink key={r} size="compact" selected={r === range} href={`${base}?hari=${r}`}>
          {r} hari terakhir
        </ChipLink>
      ))}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-left">
        <thead className="bg-bg-page type-label text-text-secondary">
          <tr className="border-b border-border-default">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="type-small">{children}</tbody>
      </table>
    </div>
  );
}

export const cell = "border-b border-border-default px-4 py-2.5";
