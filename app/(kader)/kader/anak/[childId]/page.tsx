import { PageHeader } from "@/components/kader/page-header";
import { ZBadge } from "@/components/kader/z-badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, today } from "@/lib/date";
import { linkedMother, listMeasurements } from "@/lib/db/queries/kader";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { formatNumber, formatWeight } from "@/lib/domain/format";
import { loadChild, sexLabel } from "./load-child";
import { ArchiveChildForm } from "@/components/kader/archive-forms";
import { LinkMotherCard } from "@/components/kader/link-mother-form";
import { PretermForm } from "@/components/kader/preterm-form";
import { PretermNotice } from "@/components/ui/preterm-notice";

export const metadata = { title: "Detail anak" };

export default async function ChildPage({ params }: { params: Promise<{ childId: string }> }) {
  const { child } = await loadChild(params);
  const [history, mother] = await Promise.all([listMeasurements(child.id), linkedMother(child.motherProfileId)]);
  const rows = history.reverse();
  const months = ageMonths(daysBetween(child.birthDate, today()));
  return (
    <>
      <PageHeader
        title={child.name}
        subtitle={`${sexLabel(child.sex)} · lahir ${formatDate(child.birthDate)} · ${months} bulan · ibu: ${child.motherName} (data contoh)`}
        action={
          <div className="flex flex-wrap gap-3">
            <ButtonLink variant="secondary" href={`/kader/anak/${child.id}/praktik-makan`}>
              Kuesioner praktik makan
            </ButtonLink>
            <ButtonLink href={`/kader/anak/${child.id}/ukur`}>Ukur</ButtonLink>
          </div>
        }
      />
      {child.bornPreterm === true && <PretermNotice />}
      {child.bornPreterm === null && <PretermForm childId={child.id} />}
      {rows.length === 0 ? (
        <EmptyState
          title="Belum ada pengukuran"
          body="Ukur berat dan panjang/tinggi badan untuk melihat status gizi."
        />
      ) : (
        <>
          <Card className="md:hidden">
            <ul className="flex flex-col">
              {rows.map((m) => (
                <li key={m.id} className="flex flex-col gap-2 border-b border-border-default p-4 last:border-b-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="type-body-strong">{formatDate(m.measuredOn)}</p>
                      <p className="type-small text-text-secondary">
                        BB {m.weightKg === null ? "—" : `${formatWeight(m.weightKg)} kg`} · PB/TB{" "}
                        {m.lengthHeightCm === null ? "—" : `${formatNumber(m.lengthHeightCm)} cm`}
                      </p>
                    </div>
                    <ButtonLink variant="secondary" href={`/kader/anak/${child.id}/hasil/${m.id}`}>
                      Lihat<span className="sr-only"> hasil {formatDate(m.measuredOn)}</span>
                    </ButtonLink>
                  </div>
                  <dl className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-3">
                    {(
                      [
                        ["lhfa", "PB/U–TB/U"],
                        ["wfa", "BB/U"],
                        ["wflh", "BB/PB–BB/TB"],
                      ] as const
                    ).map(([k, label]) => (
                      <div key={k}>
                        <dt className="type-caption text-text-secondary">{label}</dt>
                        <dd>
                          <ZBadge measurement={m} indicator={k} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="relative overflow-x-auto max-md:hidden">
            <table className="w-full min-w-3xl border-collapse text-left">
              <thead className="bg-bg-page type-label text-text-secondary">
                <tr className="border-b border-border-default">
                  {["Tanggal", "BB", "PB/TB", "PB/U–TB/U", "BB/U", "BB/PB–BB/TB", "Aksi"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id} className="border-b border-border-default last:border-b-0">
                    <th scope="row" className="px-4 py-2.5 type-label whitespace-nowrap">
                      {formatDate(m.measuredOn)}
                    </th>
                    <td className="px-4 py-2.5 type-small whitespace-nowrap">
                      {m.weightKg === null ? "—" : `${formatWeight(m.weightKg)} kg`}
                    </td>
                    <td className="px-4 py-2.5 type-small whitespace-nowrap">
                      {m.lengthHeightCm === null ? "—" : `${formatNumber(m.lengthHeightCm)} cm`}
                    </td>
                    {(["lhfa", "wfa", "wflh"] as const).map((k) => (
                      <td key={k} className="px-4 py-2.5">
                        <ZBadge measurement={m} indicator={k} />
                      </td>
                    ))}
                    <td className="px-4 py-2.5">
                      <ButtonLink variant="ghost" href={`/kader/anak/${child.id}/hasil/${m.id}`}>
                        Lihat<span className="sr-only"> hasil {formatDate(m.measuredOn)}</span>
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
      <LinkMotherCard childId={child.id} linked={mother} />
      <ArchiveChildForm childId={child.id} childName={child.name} />
    </>
  );
}
