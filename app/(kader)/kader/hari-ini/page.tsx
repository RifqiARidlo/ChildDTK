import { PageHeader } from "@/components/kader/page-header";
import { ZBadge } from "@/components/kader/z-badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipLink } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { formatLongDate, today } from "@/lib/date";
import { todayBoard, type Alert } from "@/lib/db/queries/kader";
import { ageMonths, daysBetween } from "@/lib/domain/age";

export const metadata = { title: "Hari ini" };

const ALERT_LABEL: Record<string, string> = {
  CLS_BAHAYA: "Rujuk",
  CLS_RISIKO: "Konseling",
  WT_NOT_GAIN_2X: "BB tidak naik 2×",
  WT_NOT_GAIN_1X: "BB tidak naik",
  Z_CROSS: "Memotong garis SD",
  Z_DROP: "Z-score turun", // kode lama, masih ada di peringatan yang tersimpan
  Z_NEAR_MINUS2: "Mendekati −2 SD",
};

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "belum", label: "Belum diukur" },
  { key: "perhatian", label: "Perlu perhatian" },
] as const;

function AlertBadges({ alerts }: { alerts: Alert[] }) {
  const unique = [...new Map(alerts.map((a) => [a.ruleCode, a])).values()];
  if (!unique.length) return <span className="type-small text-text-secondary">—</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {unique.map((a) => (
        <StatusBadge key={a.id} status={a.level}>
          {ALERT_LABEL[a.ruleCode] ?? a.title}
        </StatusBadge>
      ))}
    </span>
  );
}

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const profile = await requireRole(STAFF_ROLES);
  const date = today();
  const [rows, { filter = "semua" }] = await Promise.all([todayBoard(profile, date), searchParams]);
  const measured = rows.filter((r) => r.measurement);
  const attention = rows.filter((r) => r.alerts.length > 0);
  const visible = filter === "belum" ? rows.filter((r) => !r.measurement) : filter === "perhatian" ? attention : rows;

  const stats = [
    { value: rows.length, label: "Anak terdaftar", tone: "text-text-primary" },
    { value: measured.length, label: "Sudah diukur", tone: "text-text-primary" },
    { value: attention.length, label: "Perlu perhatian", tone: "text-status-bahaya-fg" },
    { value: rows.length - measured.length, label: "Belum diukur", tone: "text-text-secondary" },
  ];

  return (
    <>
      <PageHeader
        title={`Hari ini · ${formatLongDate(date)}`}
        subtitle="Data contoh (fiktif)"
        action={<ButtonLink href="/kader/anak/tambah">+ Tambah anak</ButtonLink>}
      />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col-reverse gap-1 rounded-lg border border-border-default bg-bg-surface p-4"
          >
            <dt className="type-small text-text-secondary">{s.label}</dt>
            <dd className={`type-display ${s.tone}`}>{s.value}</dd>
          </div>
        ))}
      </dl>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 md:gap-3">
          <h2 className="type-title max-md:basis-full md:flex-1">Antrean &amp; hasil</h2>
          {FILTERS.map((f) => (
            <ChipLink key={f.key} size="compact" selected={filter === f.key} href={`/kader/hari-ini?filter=${f.key}`}>
              {f.label}
            </ChipLink>
          ))}
        </div>
        {visible.length === 0 ? (
          <EmptyState
            title={rows.length ? "Tidak ada anak di filter ini" : "Belum ada anak terdaftar"}
            body={rows.length ? "Pilih filter lain." : "Tambahkan anak untuk mulai mengukur."}
          />
        ) : (
          <>
            <ul className="flex flex-col border-t border-border-default md:hidden">
              {visible.map(({ child, measurement, alerts }) => (
                <li key={child.id} className="flex flex-col gap-2 border-b border-border-default p-4 last:border-b-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="type-body-strong">{child.name}</p>
                      <p className="type-small text-text-secondary">
                        {ageMonths(daysBetween(child.birthDate, date))} bulan
                      </p>
                    </div>
                    {measurement ? (
                      <ButtonLink variant="secondary" href={`/kader/anak/${child.id}/hasil/${measurement.id}`}>
                        Lihat<span className="sr-only"> hasil {child.name}</span>
                      </ButtonLink>
                    ) : (
                      <ButtonLink href={`/kader/anak/${child.id}/ukur`}>
                        Ukur<span className="sr-only"> {child.name}</span>
                      </ButtonLink>
                    )}
                  </div>
                  <dl className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
                    <div>
                      <dt className="type-caption text-text-secondary">PB/U–TB/U</dt>
                      <dd>
                        <ZBadge measurement={measurement} indicator="lhfa" />
                      </dd>
                    </div>
                    <div>
                      <dt className="type-caption text-text-secondary">BB/PB–BB/TB</dt>
                      <dd>
                        <ZBadge measurement={measurement} indicator="wflh" />
                      </dd>
                    </div>
                  </dl>
                  {alerts.length > 0 && <AlertBadges alerts={alerts} />}
                </li>
              ))}
            </ul>
            <div className="relative overflow-x-auto max-md:hidden">
              <table className="w-full min-w-3xl border-collapse text-left">
                <thead className="bg-bg-page type-label text-text-secondary">
                  <tr className="border-b border-border-default">
                    {["Nama anak", "Usia", "PB/U–TB/U", "BB/PB–BB/TB", "Peringatan", "Aksi"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map(({ child, measurement, alerts }) => (
                    <tr key={child.id} className="border-b border-border-default last:border-b-0">
                      <th scope="row" className="px-4 py-2.5 type-body-strong">
                        {child.name}
                      </th>
                      <td className="px-4 py-2.5 type-small whitespace-nowrap">
                        {ageMonths(daysBetween(child.birthDate, date))} bln
                      </td>
                      <td className="px-4 py-2.5">
                        <ZBadge measurement={measurement} indicator="lhfa" />
                      </td>
                      <td className="px-4 py-2.5">
                        <ZBadge measurement={measurement} indicator="wflh" />
                      </td>
                      <td className="px-4 py-2.5">
                        <AlertBadges alerts={alerts} />
                      </td>
                      <td className="px-4 py-2.5">
                        {measurement ? (
                          <ButtonLink variant="ghost" href={`/kader/anak/${child.id}/hasil/${measurement.id}`}>
                            Lihat
                            <span className="sr-only"> hasil {child.name}</span>
                          </ButtonLink>
                        ) : (
                          <ButtonLink href={`/kader/anak/${child.id}/ukur`}>
                            Ukur
                            <span className="sr-only"> {child.name}</span>
                          </ButtonLink>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
