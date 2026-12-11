import { notFound } from "next/navigation";
import { GrowthChart } from "@/components/kader/growth-chart";
import { PageHeader } from "@/components/kader/page-header";
import { zOf } from "@/components/kader/z-badge";
import { AlertCard } from "@/components/ui/alert-card";
import { ButtonLink } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { ProvisionalBadge, StatusBadge } from "@/components/ui/status-badge";
import { clinicalRules, type Indicator } from "@/config/clinical-rules";
import { formatDate } from "@/lib/date";
import { getMeasurement, listAlertsFor, listMeasurements } from "@/lib/db/queries/kader";
import { ageMonths } from "@/lib/domain/age";
import { classify, indicatorLabel, indicatorLongLabel } from "@/lib/domain/classify";
import { formatNumber, formatWeight, formatZ } from "@/lib/domain/format";
import { computeZScores, STANDING_FROM_DAY } from "@/lib/domain/zscore";
import { zId } from "@/lib/form";
import { loadChild, sexLabel } from "../../load-child";
import { PretermNotice } from "@/components/ui/preterm-notice";

export const metadata = { title: "Hasil" };

const INDICATORS: Indicator[] = ["lhfa", "wfa", "wflh"];

export default async function ResultPage({
  params,
}: {
  params: Promise<{ childId: string; measurementId: string }>;
}) {
  const { child } = await loadChild(params);
  const { measurementId } = await params;
  if (!zId.safeParse(measurementId).success) notFound();
  const m = await getMeasurement(child.id, measurementId);
  if (!m) notFound();
  const [history, alerts] = await Promise.all([listMeasurements(child.id), listAlertsFor(m.id)]);
  const usesHeight = m.ageDays >= STANDING_FROM_DAY;
  const scores = computeZScores({ ...m, sex: child.sex });
  const points = history
    .filter((h) => h.measuredOn <= m.measuredOn)
    .flatMap((h) => (h.lengthHeightCm === null ? [] : [{ ...h, lengthHeightCm: h.lengthHeightCm, z: h.zLhfa }]));
  const subtitle = [
    sexLabel(child.sex),
    `${ageMonths(m.ageDays)} bulan`,
    `diukur ${formatDate(m.measuredOn)} (${m.position === "recumbent" ? "berbaring" : "berdiri"})`,
    m.weightKg === null ? null : `BB ${formatWeight(m.weightKg)} kg`,
    m.lengthHeightCm === null
      ? null
      : `${m.position === "recumbent" ? "PB" : "TB"} ${formatNumber(m.lengthHeightCm)} cm`,
    "data contoh",
  ];

  return (
    <>
      <PageHeader title={`Hasil · ${child.name}`} subtitle={subtitle.filter(Boolean).join(" · ")} />
      {child.bornPreterm === true && <PretermNotice />}
      <div className="grid gap-4 md:grid-cols-3">
        {INDICATORS.map((key) => {
          const z = zOf(m, key);
          const band = z === null ? null : classify(key, z);
          return (
            <Card key={key}>
              <h2 className="type-small text-text-secondary">
                {indicatorLabel(key, usesHeight)} · {indicatorLongLabel(key, usesHeight)}
              </h2>
              {z === null || !band ? (
                <p className="mt-2 type-small">Belum dihitung. {scores[key].reason}</p>
              ) : (
                <p className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="type-heading-lg">{formatZ(z)}</span>
                  <StatusBadge status={band.status}>{band.label}</StatusBadge>
                </p>
              )}
              {m.flags[key] && <p className="mt-2 type-small text-status-bahaya-fg">{m.flags[key]}</p>}
            </Card>
          );
        })}
      </div>
      {clinicalRules.classification.provisional && (
        <div className="flex flex-wrap items-center gap-3">
          <ProvisionalBadge>Belum tervalidasi</ProvisionalBadge>
          <p className="type-small text-text-secondary">
            Kategori mengikuti {clinicalRules.classification.source}; tabel ambang masih menunggu verifikasi (O-06).
          </p>
        </div>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <h2 className="mb-3 type-title">
            Grafik {indicatorLabel("lhfa", usesHeight)} · {sexLabel(child.sex).toLowerCase()}{" "}
            {m.ageDays < STANDING_FROM_DAY ? "0–24" : "0–60"} bulan
          </h2>
          <GrowthChart sex={child.sex} points={points} ageDays={m.ageDays} />
        </Card>
        <div className="flex flex-col gap-3">
          {alerts.length === 0 && <Notice tone="success">Tidak ada aturan peringatan yang terpicu.</Notice>}
          {alerts.map((a) => (
            <AlertCard
              key={a.id}
              ruleCode={a.ruleCode}
              title={a.title}
              reason={a.reason}
              action={a.recommendation}
              provisional={a.provisional}
            />
          ))}
          {alerts.some((a) => a.status === "open") && (
            <ButtonLink href="/kader/peringatan">Catat tindak lanjut</ButtonLink>
          )}
          <ButtonLink variant="secondary" href={`/kader/anak/${child.id}/praktik-makan`}>
            Isi kuesioner praktik makan
          </ButtonLink>
          <ButtonLink variant="ghost" href="/kader/hari-ini">
            Kembali ke hari ini
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
