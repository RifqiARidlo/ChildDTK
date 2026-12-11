import { CircleCheck, Ruler, Siren, TriangleAlert, Users } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/kader/page-header";
import { ZBadge } from "@/components/kader/z-badge";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipLink } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { formatLongDate, today } from "@/lib/date";
import { todayBoard, type Alert } from "@/lib/db/queries/kader";
import { alertTier, type AlertTier } from "@/lib/domain/ews";
import { ageMonths, daysBetween } from "@/lib/domain/age";

export const metadata = { title: "Hari ini" };

const ALERT_LABEL: Record<string, string> = {
  CLS_BAHAYA: "Rujuk segera",
  CLS_RISIKO: "Rujuk ke Puskesmas",
  WT_NOT_GAIN_2X: "BB tidak naik 2×",
  WT_NOT_GAIN_1X: "BB tidak naik",
  Z_CROSS: "Memotong garis SD",
  Z_DROP: "Z-score turun",
  Z_NEAR_MINUS2: "Mendekati −2 SD",
};

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "belum", label: "Belum diukur" },
  { key: "rujukan", label: "Perlu rujukan" },
  { key: "peringatan", label: "Peringatan" },
] as const;

/** Tingkat tertinggi peringatan seorang anak (D-042); null bila tidak ada. */
function topTier(alerts: Alert[]): AlertTier | null {
  if (alerts.some((a) => alertTier(a.ruleCode) === "rujukan")) return "rujukan";
  return alerts.length ? "peringatan" : null;
}

function AlertBadges({ alerts }: { alerts: Alert[] }) {
  const unique = [...new Map(alerts.map((a) => [a.ruleCode, a])).values()];
  if (!unique.length) return <span className="type-small text-text-secondary">—</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {unique.map((a) => (
        <StatusBadge key={a.id} status={alertTier(a.ruleCode) === "rujukan" ? "bahaya" : "waspada"}>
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
  const referral = rows.filter((r) => topTier(r.alerts) === "rujukan");
  const warning = rows.filter((r) => topTier(r.alerts) === "peringatan");
  const visible =
    filter === "belum"
      ? rows.filter((r) => !r.measurement)
      : filter === "rujukan"
        ? referral
        : filter === "peringatan"
          ? warning
          : rows;

  const stats = [
    { value: rows.length, label: "Anak terdaftar", tone: "text-action-primary", bg: "bg-bg-subtle", Icon: Users, filter: "semua" },
    { value: measured.length, label: "Sudah diukur", tone: "text-status-normal-fg", bg: "bg-status-normal-bg", Icon: CircleCheck, filter: "semua" },
    { value: referral.length, label: "Perlu tata laksana / rujukan", tone: "text-status-bahaya-fg", bg: "bg-status-bahaya-bg", Icon: Siren, filter: "rujukan" },
    { value: warning.length, label: "Peringatan", tone: "text-status-waspada-fg", bg: "bg-status-waspada-bg", Icon: TriangleAlert, filter: "peringatan" },
    { value: rows.length - measured.length, label: "Belum diukur", tone: "text-text-secondary", bg: "bg-bg-warm", Icon: Ruler, filter: "belum" },
  ];
  const progress = rows.length ? Math.round((measured.length / rows.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title={`Hari ini · ${formatLongDate(date)}`}
        subtitle="Data contoh (fiktif)"
        action={<ButtonLink href="/kader/anak/tambah">+ Tambah anak</ButtonLink>}
      />
      <div data-guide="kader-ringkasan" className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ Icon, ...s }) => (
          <Link
            key={s.label}
            href={`/kader/hari-ini?filter=${s.filter}`}
            className={`flex items-start justify-between gap-2 rounded-lg border bg-bg-surface p-4 transition hover:border-border-brand hover:shadow-md motion-reduce:transition-none ${filter === s.filter && s.filter !== "semua" ? "border-border-brand" : "border-border-default"}`}
          >
            <div className="flex flex-col-reverse gap-1">
              <p className="type-small text-text-secondary">{s.label}</p>
              <p className={`type-display ${s.tone}`}>{s.value}</p>
            </div>
            <span aria-hidden className={`inline-flex size-10 items-center justify-center rounded-full ${s.bg}`}>
              <Icon className={`size-5 ${s.tone}`} />
            </span>
          </Link>
        ))}
      </div>
      {rows.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="type-small text-text-secondary">
            Progres hari ini: {measured.length} dari {rows.length} anak sudah diukur ({progress}%)
          </p>
          <ProgressBar value={measured.length / rows.length} label="Progres pengukuran hari ini" />
        </div>
      )}
      <Card guide="kader-antrean" className="overflow-hidden">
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
                        <span className="flex items-center gap-3">
                          <Avatar name={child.name} sex={child.sex} />
                          {child.name}
                        </span>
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
