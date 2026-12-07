import { PageHeader } from "@/components/kader/page-header";
import { CategoryBar, CoverageBars, shortMonth, TrendLine } from "@/components/kader/report-charts";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { today } from "@/lib/date";
import { getPosyandu, reportRows, trendRows } from "@/lib/db/queries/kader";
import { formatPercent } from "@/lib/domain/format";
import { previousMonths, REPORT_INDICATORS, reportTrend, summarizeReport, TREND_INDICATORS } from "@/lib/domain/report";
import { formatMonth, reportMonth } from "@/lib/report-month";

export const metadata = { title: "Laporan" };

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const profile = await requireRole(STAFF_ROLES);
  const month = reportMonth((await searchParams).bulan);
  const months = previousMonths(month, 6);
  const [rows, posyandu, history] = await Promise.all([
    reportRows(profile, month),
    getPosyandu(profile),
    trendRows(profile, months),
  ]);
  const summary = summarizeReport(rows);
  const trend = reportTrend(months.map((m) => ({ month: m, summary: summarizeReport(history.get(m) ?? []) })));
  const stats = [
    { label: "Anak terdaftar", value: summary.total },
    { label: "Diukur bulan ini", value: summary.measured },
    { label: "Belum diukur", value: summary.total - summary.measured },
  ];
  return (
    <>
      <PageHeader
        title="Laporan Posyandu"
        subtitle={`${posyandu?.name ?? "Semua Posyandu"} · ${formatMonth(month)} · pengukuran terakhir tiap anak di bulan ini`}
        action={
          summary.total > 0 && <ButtonLink href={`/kader/laporan/csv?bulan=${month}`}>Unduh CSV</ButtonLink>
        }
      />
      <form className="flex flex-wrap items-end gap-3">
        <div className="min-w-52">
          <TextField label="Bulan" name="bulan" type="month" max={today().slice(0, 7)} defaultValue={month} />
        </div>
        <Button type="submit" variant="secondary">
          Tampilkan
        </Button>
      </form>
      {summary.total === 0 ? (
        <EmptyState title="Belum ada anak terdaftar" body="Tambahkan anak di Daftar anak." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((s) => (
              <Card key={s.label} className="flex flex-col gap-1 p-4">
                <span className="type-small text-text-secondary">{s.label}</span>
                <span className="type-heading-lg">{s.value}</span>
              </Card>
            ))}
          </div>
          <Card className="flex flex-col gap-2 p-4">
            <h2 className="type-title">Peringatan terbuka</h2>
            <p className="flex flex-wrap gap-2">
              <StatusBadge status="bahaya">Bahaya: {summary.alerts.bahaya}</StatusBadge>
              <StatusBadge status="risiko">Risiko: {summary.alerts.risiko}</StatusBadge>
              <StatusBadge status="waspada">Waspada: {summary.alerts.waspada}</StatusBadge>
            </p>
          </Card>
          <Card className="flex flex-col gap-5 p-4 lg:p-5">
            <h2 className="type-heading">Sebaran status gizi · {formatMonth(month)}</h2>
            <div className="grid gap-6 lg:grid-cols-3">
              {REPORT_INDICATORS.map(({ key, label }) => (
                <CategoryBar key={key} title={label} measured={summary.measured} categories={summary.categories[key]} />
              ))}
            </div>
          </Card>
          <Card className="flex flex-col gap-5 p-4 lg:p-5">
            <div className="flex flex-col gap-1">
              <h2 className="type-heading">Tren 6 bulan</h2>
              <p className="type-small text-text-secondary">
                Persentase anak berkategori risiko atau bahaya dari anak yang diukur tiap bulan. Arahkan kursor ke titik
                untuk melihat angkanya.
              </p>
            </div>
            <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
              {TREND_INDICATORS.map(({ key, label, term }) => (
                <TrendLine
                  key={key}
                  title={`${label}`}
                  points={trend.map((t) => ({
                    month: t.month,
                    percent: t.percent[key],
                    detail: `${t.flagged[key]} dari ${t.measured} anak (${term})`,
                  }))}
                />
              ))}
              <CoverageBars points={trend} />
            </div>
            <details className="rounded-md border border-border-default">
              <summary className="flex min-h-12 cursor-pointer items-center px-4 type-body-strong text-text-brand">
                Lihat tabel tren
              </summary>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-bg-page type-label text-text-secondary">
                    <tr className="border-b border-border-default">
                      <th scope="col" className="px-4 py-2.5 font-semibold">
                        Bulan
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                        Diukur / terdaftar
                      </th>
                      {TREND_INDICATORS.map((t) => (
                        <th key={t.key} scope="col" className="px-4 py-2.5 text-right font-semibold">
                          {t.term}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {trend.map((t) => (
                      <tr key={t.month} className="border-b border-border-default last:border-b-0">
                        <th scope="row" className="px-4 py-2.5 type-body">
                          {shortMonth(t.month)}
                        </th>
                        <td className="px-4 py-2.5 text-right type-body">
                          {t.measured}/{t.total}
                        </td>
                        {TREND_INDICATORS.map(({ key }) => (
                          <td key={key} className="px-4 py-2.5 text-right type-body">
                            {t.flagged[key]}
                            {t.percent[key] !== null && (
                              <span className="text-text-secondary"> · {formatPercent((t.percent[key] ?? 0) / 100)}</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </Card>
          <details className="flex flex-col gap-3">
            <summary className="flex min-h-12 cursor-pointer items-center type-body-strong text-text-brand">
              Lihat tabel kategori {formatMonth(month)}
            </summary>
          <div className="grid gap-3 xl:grid-cols-3">
              {REPORT_INDICATORS.map(({ key, label }) => (
                <Card key={key} className="overflow-x-auto p-0">
                  <table className="w-full border-collapse text-left">
                    <caption className="px-4 pt-4 pb-2 text-left type-title">{label}</caption>
                    <thead className="bg-bg-page type-label text-text-secondary">
                      <tr className="border-b border-border-default">
                        <th scope="col" className="px-4 py-2.5 font-semibold">
                          Kategori
                        </th>
                        <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                          Jumlah anak
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.categories[key].map((c) => (
                        <tr key={c.label} className="border-b border-border-default last:border-b-0">
                          <th scope="row" className="px-4 py-2.5">
                            <StatusBadge status={c.status}>{c.label}</StatusBadge>
                          </th>
                          <td className="px-4 py-2.5 text-right type-body-strong">{c.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              ))}
            </div>
          </details>
          <p className="type-caption text-text-secondary">
            Kategori: Permenkes No. 2 Tahun 2020. Nilai z-score per anak ada di file CSV. Data contoh (fiktif).
          </p>
        </>
      )}
    </>
  );
}
