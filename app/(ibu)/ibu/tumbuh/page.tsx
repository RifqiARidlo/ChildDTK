import { BackBar, Disclaimer } from "@/components/ibu/app-bar";
import { GrowthSummary } from "@/components/ibu/growth-summary";
import { GrowthChart } from "@/components/kader/growth-chart";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { clinicalRules } from "@/config/clinical-rules";
import { requireMother } from "@/lib/auth/require-role";
import { formatDate } from "@/lib/date";
import { myChildMeasurements, selectedChild } from "@/lib/db/queries/ibu";
import { ageMonths } from "@/lib/domain/age";
import { formatNumber, formatWeight } from "@/lib/domain/format";
import { PretermNotice } from "@/components/ui/preterm-notice";

export const metadata = { title: "Pantau tumbuh" };

export default async function GrowthPage() {
  const profile = await requireMother();
  const { child } = await selectedChild(profile.id);
  const history = child ? await myChildMeasurements(profile.id, child.id) : [];
  const latest = history.at(-1);
  const points = history.flatMap((h) =>
    h.lengthHeightCm === null ? [] : [{ ...h, lengthHeightCm: h.lengthHeightCm, z: h.zLhfa }],
  );
  return (
    <>
      <BackBar title={child ? `Pantau tumbuh · ${child.name}` : "Pantau tumbuh"} href="/ibu/beranda" />
      <main className="flex flex-col gap-4 px-4 py-4 lg:px-8">
        {child?.bornPreterm === true && <PretermNotice audience="ibu" />}
        {!child || !latest ? (
          <EmptyState
            title="Belum ada hasil ukur"
            body="Hasil timbang dan ukur dari kader Posyandu akan muncul di sini. Bawa anak ke Posyandu setiap bulan."
          />
        ) : (
          <>
            <Card className="flex flex-col gap-2 p-4 lg:p-5">
              <h1 className="type-title">Hasil ukur terakhir</h1>
              <p className="type-small text-text-secondary">
                {formatDate(latest.measuredOn)} · usia {ageMonths(latest.ageDays)} bulan
                {latest.weightKg !== null && ` · berat ${formatWeight(latest.weightKg)} kg`}
                {latest.lengthHeightCm !== null &&
                  ` · ${latest.position === "recumbent" ? "panjang" : "tinggi"} ${formatNumber(latest.lengthHeightCm)} cm`}
              </p>
              <GrowthSummary measurement={latest} />
              <p className="type-caption text-text-secondary">
                Diukur kader Posyandu. Kategori: {clinicalRules.classification.source}. Ada pertanyaan? Tanyakan ke
                kader atau bidan.
              </p>
            </Card>
            {points.length > 0 && (
              <Card className="p-4 lg:p-5">
                <h2 className="mb-3 type-title">Grafik panjang/tinggi badan</h2>
                <GrowthChart sex={child.sex} points={points} ageDays={latest.ageDays} />
              </Card>
            )}
            <Card className="flex flex-col gap-2 p-4">
              <h2 className="type-title">Riwayat ({history.length})</h2>
              <ul className="flex flex-col divide-y divide-border-default">
                {[...history].reverse().map((h) => (
                  <li key={h.id} className="flex flex-col gap-0.5 py-2.5">
                    <span className="type-body-strong">{formatDate(h.measuredOn)}</span>
                    <span className="type-small text-text-secondary">
                      {h.weightKg === null ? "Berat belum diukur" : `Berat ${formatWeight(h.weightKg)} kg`} ·{" "}
                      {h.lengthHeightCm === null
                        ? "panjang/tinggi belum diukur"
                        : `${h.position === "recumbent" ? "panjang" : "tinggi"} ${formatNumber(h.lengthHeightCm)} cm`}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
        <Disclaimer />
      </main>
    </>
  );
}
