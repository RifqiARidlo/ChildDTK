import { notFound } from "next/navigation";
import { PageHeader } from "@/components/kader/page-header";
import { Card, Notice } from "@/components/ui/card";
import { ProvisionalBadge } from "@/components/ui/status-badge";
import { ANC_ROLES, requireRole } from "@/lib/auth/require-role";
import { formatDate, today } from "@/lib/date";
import { getPregnancy, listAncVisits, listChildren } from "@/lib/db/queries/kader";
import { fullYears, gestationalAge } from "@/lib/domain/age";
import { formatNumber } from "@/lib/domain/format";
import { PRENATAL_FACTOR_COUNT } from "@/lib/domain/prenatal";
import { zId } from "@/lib/form";
import { AncForm, LinkChildForm } from "./anc-form";
import { features } from "@/config/features";

export const metadata = { title: "Kunjungan ANC" };

const num = (value: number | null | undefined, decimals = 1) =>
  value == null ? "" : formatNumber(value, Number.isInteger(value) ? 0 : decimals);

export default async function AncVisitPage({ params }: { params: Promise<{ pregnancyId: string }> }) {
  if (!features.anc) notFound();
  const profile = await requireRole(ANC_ROLES);
  const { pregnancyId } = await params;
  if (!zId.safeParse(pregnancyId).success) notFound();
  const pregnancy = await getPregnancy(profile, pregnancyId);
  if (!pregnancy) notFound();
  const date = today();
  const [visits, children] = await Promise.all([listAncVisits(pregnancyId), listChildren(profile)]);
  const latest = visits[0];
  const scored = visits.find((v) => v.riskFactors);
  const score = scored?.riskFactors;
  const age = pregnancy.motherBirthDate ? fullYears(pregnancy.motherBirthDate, date) : null;
  const gestation = gestationalAge(pregnancy.lmpDate, date);
  const candidates = children.filter((c) => c.birthDate >= pregnancy.lmpDate);
  const linked = children.find((c) => c.id === pregnancy.linkedChildId);

  return (
    <>
      <PageHeader
        title={`Kunjungan ANC · ${pregnancy.motherName}`}
        subtitle={[
          age === null ? null : `Usia ${age} tahun`,
          pregnancy.gravida ? `kehamilan ke-${pregnancy.gravida}` : null,
          "data contoh",
        ]
          .filter(Boolean)
          .join(" · ")}
      />
      <div className="grid items-start gap-6 xl:grid-cols-5">
        <Card className="p-6 xl:col-span-3">
          <h2 className="mb-5 type-title">Pemeriksaan hari ini</h2>
          <AncForm
            pregnancyId={pregnancy.id}
            weeks={gestation ? String(gestation.weeks) : ""}
            lmp={formatDate(pregnancy.lmpDate)}
            age={age === null ? "" : String(age)}
            firstPregnancy={pregnancy.gravida === 1}
            initial={{
              heightCm: num(latest?.maternalHeightCm),
              muacCm: num(latest?.visitDate === date ? latest.muacCm : null),
              hbGdl: num(latest?.visitDate === date ? latest.hbGdl : null),
              intervalMonths: num(latest?.intervalMonths, 0),
            }}
          />
        </Card>
        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="type-title">Skor risiko prenatal</h2>
              <ProvisionalBadge>Belum tervalidasi</ProvisionalBadge>
            </div>
            {!score || !scored ? (
              <p className="type-small text-text-secondary">
                Belum ada skor. Isi pemeriksaan, lalu pilih &quot;Simpan &amp; hitung skor&quot;.
              </p>
            ) : (
              <>
                <p className="type-caption text-text-secondary">Pemeriksaan {formatDate(scored.visitDate)}</p>
                <p className="flex flex-wrap items-center gap-3 rounded-md bg-status-risiko-bg p-3">
                  <span className="type-heading-lg text-status-risiko-fg">
                    {score.triggered.length} dari {PRENATAL_FACTOR_COUNT}
                  </span>
                  <span className="type-small">faktor risiko terdeteksi</span>
                </p>
                {score.triggered.length > 0 && (
                  <>
                    <h3 className="type-label">Faktor yang terdeteksi</h3>
                    <ul className="flex flex-col gap-3">
                      {score.triggered.map((f) => (
                        <li key={f.code} className="flex gap-2.5">
                          <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-status-risiko-fg" />
                          <span>
                            <span className="block type-body-strong">{f.label}</span>
                            <span className="block type-small text-text-secondary">{f.threshold}</span>
                            <span className="block type-caption text-text-secondary">Sumber: {f.source}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {score.missing.length > 0 && (
                  <p className="type-small text-text-secondary">
                    Belum dinilai karena data kosong: {score.missing.join(", ")}.
                  </p>
                )}
                {score.notApplicable.length > 0 && (
                  <p className="type-small text-text-secondary">Tidak berlaku: {score.notApplicable.join(", ")}.</p>
                )}
              </>
            )}
            <Notice tone="info">
              Bukan diagnosis. Skor berbasis aturan sementara dan belum divalidasi pada data Indonesia. Gunakan sebagai
              bahan konseling, bukan keputusan klinis.
            </Notice>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 type-title">Tautkan ke data anak setelah lahir</h2>
            {linked ? (
              <p className="type-small">Tertaut ke {linked.name}.</p>
            ) : candidates.length === 0 ? (
              <p className="type-small text-text-secondary">
                Belum ada anak di Posyandu yang lahir setelah HPHT kehamilan ini.
              </p>
            ) : (
              <LinkChildForm
                pregnancyId={pregnancy.id}
                candidates={candidates.map((c) => ({
                  id: c.id,
                  label: `${c.name} · lahir ${formatDate(c.birthDate)} · ibu ${c.motherName}`,
                }))}
              />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
