import { PageHeader } from "@/components/kader/page-header";
import { AlertCard } from "@/components/ui/alert-card";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipLink } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { formatDate, formatDayMonth, localDate } from "@/lib/date";
import { listAlerts } from "@/lib/db/queries/kader";
import { ageMonths } from "@/lib/domain/age";
import { alertTier, TIER_LABEL, type AlertTier } from "@/lib/domain/ews";
import { ResolveForm } from "./resolve-form";

export const metadata = { title: "Peringatan dini" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const profile = await requireRole(STAFF_ROLES);
  const [rows, { filter = "semua" }] = await Promise.all([listAlerts(profile), searchParams]);
  const open = rows.filter((r) => r.alert.status === "open");
  const done = rows.filter((r) => r.alert.status === "done");
  const byTier = (tier: AlertTier) => open.filter((r) => alertTier(r.alert.ruleCode) === tier);
  const filters = [
    { key: "semua", label: `Semua · ${open.length}`, rows: open },
    { key: "rujukan", label: `${TIER_LABEL.rujukan} · ${byTier("rujukan").length}`, rows: byTier("rujukan") },
    { key: "peringatan", label: `${TIER_LABEL.peringatan} · ${byTier("peringatan").length}`, rows: byTier("peringatan") },
    { key: "selesai", label: "Sudah ditindaklanjuti", rows: done },
  ];
  const active = filters.find((f) => f.key === filter) ?? filters[0]!;

  return (
    <>
      <PageHeader
        title="Peringatan dini"
        subtitle="Dihitung otomatis setelah setiap pengukuran · merah = perlu tata laksana/rujukan, kuning = pemantauan dan edukasi"
      />
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <ChipLink key={f.key} selected={f.key === active.key} href={`/kader/peringatan?filter=${f.key}`}>
            {f.label}
          </ChipLink>
        ))}
      </div>
      {active.rows.length === 0 && (
        <EmptyState title="Tidak ada peringatan di sini" body="Peringatan muncul setelah pengukuran memicu aturan." />
      )}
      {active.rows.map(({ alert, child, measurement, resolver }) => (
        <Card key={alert.id} className="grid items-center gap-4 p-4 lg:grid-cols-4">
          <div>
            <p className="type-body-strong">{child.name}</p>
            <p className="type-small text-text-secondary">
              {ageMonths(measurement.ageDays)} bln · diukur {formatDayMonth(measurement.measuredOn)}
            </p>
          </div>
          <div className="lg:col-span-2">
            <AlertCard
              ruleCode={alert.ruleCode}
              title={alert.title}
              reason={alert.reason}
              action={alert.recommendation}
              provisional={alert.provisional}
            />
          </div>
          <div className="flex flex-col items-start gap-2">
            {alert.status === "open" ? (
              <ResolveForm alertId={alert.id} childName={child.name} />
            ) : (
              <div className="type-small">
                <p className="type-label">Ditindaklanjuti</p>
                <p>
                  {resolver ?? "Petugas"}
                  {alert.resolvedAt && ` · ${formatDate(localDate(alert.resolvedAt))}`}
                </p>
                <p className="text-text-secondary">{alert.resolutionNote}</p>
              </div>
            )}
            <ButtonLink variant="ghost" href={`/kader/anak/${child.id}/hasil/${measurement.id}`}>
              Lihat anak<span className="sr-only"> {child.name}</span>
            </ButtonLink>
          </div>
        </Card>
      ))}
    </>
  );
}
