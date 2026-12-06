import { PageHeader } from "@/components/kader/page-header";
import { Card, Notice } from "@/components/ui/card";
import { ProvisionalBadge } from "@/components/ui/status-badge";
import { formatDate, today } from "@/lib/date";
import { latestFeeding } from "@/lib/db/queries/kader";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { loadChild } from "../load-child";
import { FeedingForm } from "./feeding-form";

export const metadata = { title: "Praktik makan" };

export default async function FeedingPage({ params }: { params: Promise<{ childId: string }> }) {
  const { child } = await loadChild(params);
  const latest = await latestFeeding(child.id);
  const months = ageMonths(daysBetween(child.birthDate, today()));
  return (
    <>
      <PageHeader
        title={`Praktik makan · ${child.name}`}
        subtitle={`${months} bulan · tanyakan kepada pengasuh tentang kemarin, pagi sampai malam · data contoh`}
      />
      <div className="grid items-start gap-6 xl:grid-cols-5">
        <Card className="p-6 xl:col-span-3">
          <h2 className="mb-5 type-title">Kuesioner</h2>
          <FeedingForm childId={child.id} />
        </Card>
        <Card className="flex flex-col gap-3 p-5 xl:col-span-2">
          <h2 className="type-title">Rekomendasi</h2>
          {!latest ? (
            <p className="type-small text-text-secondary">Isi kuesioner untuk melihat rekomendasi.</p>
          ) : (
            <>
              <p className="type-caption text-text-secondary">Diisi {formatDate(latest.assessedOn)}</p>
              {latest.recommendations.length === 0 && (
                <Notice tone="success">Tidak ada aturan yang terpicu dari jawaban ini.</Notice>
              )}
              <ul className="flex flex-col gap-3">
                {latest.recommendations.map((r) => (
                  <li key={r.ruleCode} className="rounded-md bg-bg-subtle p-4">
                    <p className="type-body-strong">{r.action}</p>
                    <p className="mt-1 type-small">Alasan: {r.reason}</p>
                    {r.source && <p className="mt-1 type-caption text-text-secondary">Sumber: {r.source}</p>}
                    {r.provisional && (
                      <p className="mt-2">
                        <ProvisionalBadge>Belum tervalidasi</ProvisionalBadge>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
          <Notice tone="info">
            Aturan bertanda IYCF mengikuti WHO &amp; UNICEF (2021). Aturan kehabisan pangan dan sakit masih sementara (O-11).
            Gunakan sebagai bahan konseling, bukan keputusan klinis.
          </Notice>
        </Card>
      </div>
    </>
  );
}
