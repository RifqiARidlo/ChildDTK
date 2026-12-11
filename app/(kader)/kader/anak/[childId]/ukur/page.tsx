import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { clinicalRules } from "@/config/clinical-rules";
import { formatDate, today } from "@/lib/date";
import { listMeasurements } from "@/lib/db/queries/kader";
import { calendarAge, daysBetween } from "@/lib/domain/age";
import { formatNumber, formatWeight } from "@/lib/domain/format";
import { STANDING_FROM_DAY } from "@/lib/domain/zscore";
import { loadChild, sexLabel } from "../load-child";
import { MeasureForm } from "./measure-form";
import { PretermNotice } from "@/components/ui/preterm-notice";

export const metadata = { title: "Ukur" };

export default async function MeasurePage({ params }: { params: Promise<{ childId: string }> }) {
  const { child } = await loadChild(params);
  const date = today();
  const ageDays = daysBetween(child.birthDate, date);
  const age = calendarAge(child.birthDate, date);
  const history = await listMeasurements(child.id);
  const current = history.find((m) => m.measuredOn === date);
  const previous = history.filter((m) => m.measuredOn < date).reverse();
  const [last, before] = previous;

  return (
    <>
      <PageHeader
        title={`Ukur · ${child.name}`}
        subtitle={`${sexLabel(child.sex)} · lahir ${formatDate(child.birthDate)} · usia ${age.months} bulan ${age.days} hari · ibu: ${child.motherName} (data contoh)`}
      />
      {child.bornPreterm === true && <PretermNotice />}
      {ageDays > clinicalRules.measurement.maxAgeDays ? (
        <EmptyState title="Usia di atas 60 bulan" body="Standar WHO di aplikasi ini hanya untuk anak 0–60 bulan." />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-3">
          <Card className="p-6 xl:col-span-2">
            <h2 className="mb-5 type-title">Data pengukuran hari ini</h2>
            <MeasureForm
              childId={child.id}
              standing={ageDays >= STANDING_FROM_DAY}
              initial={{
                weightKg: current?.weightKg == null ? "" : formatWeight(current.weightKg),
                lengthHeightCm: current?.lengthHeightCm == null ? "" : formatNumber(current.lengthHeightCm),
                position: current?.position,
              }}
            />
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 type-title">Pengukuran sebelumnya</h2>
            {previous.length === 0 ? (
              <p className="type-small text-text-secondary">Belum ada pengukuran.</p>
            ) : (
              <table className="w-full text-left">
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Tanggal</th>
                    <th scope="col">Berat</th>
                    <th scope="col">Panjang atau tinggi</th>
                  </tr>
                </thead>
                <tbody>
                  {previous.slice(0, 6).map((m) => (
                    <tr key={m.id} className="border-t border-border-default">
                      <td className="py-2 type-small text-text-secondary">{formatDate(m.measuredOn)}</td>
                      <td className="py-2 type-small">{m.weightKg === null ? "—" : `${formatWeight(m.weightKg)} kg`}</td>
                      <td className="py-2 type-small">
                        {m.lengthHeightCm === null ? "—" : `${formatNumber(m.lengthHeightCm)} cm`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {last?.weightKg != null && before?.weightKg != null && last.weightKg <= before.weightKg && (
              <p className="mt-3 type-small text-status-waspada-fg">
                BB tidak naik di kunjungan terakhir ({formatWeight(before.weightKg)} → {formatWeight(last.weightKg)} kg).
                Bila hari ini juga tidak naik, peringatan &quot;BB tidak naik 2×&quot; muncul setelah simpan.
              </p>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
