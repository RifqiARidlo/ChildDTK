import { PageHeader } from "@/components/kader/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ANC_ROLES, requireRole } from "@/lib/auth/require-role";
import { formatDate, today } from "@/lib/date";
import { listPosyandu, listPregnancies } from "@/lib/db/queries/kader";
import { gestationalAge } from "@/lib/domain/age";
import { PregnancyForm } from "./pregnancy-form";
import { features } from "@/config/features";
import { notFound } from "next/navigation";

export const metadata = { title: "ANC / prenatal" };

export default async function AncPage() {
  if (!features.anc) notFound();
  const profile = await requireRole(ANC_ROLES);
  const [rows, posyandu] = await Promise.all([listPregnancies(profile), listPosyandu()]);
  const options = posyandu.filter((p) => profile.role === "admin" || p.id === profile.posyanduId);
  const date = today();
  return (
    <>
      <PageHeader title="ANC / prenatal" subtitle={`${rows.length} kehamilan · data contoh (fiktif)`} />
      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-3 xl:col-span-2">
          {rows.length === 0 && <EmptyState title="Belum ada data kehamilan" body="Tambahkan lewat formulir." />}
          {rows.map((p) => {
            const g = gestationalAge(p.lmpDate, date);
            return (
              <Card key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="type-body-strong">{p.motherName}</p>
                  <p className="type-small text-text-secondary">
                    HPHT {formatDate(p.lmpDate)}
                    {p.linkedChildId ? " · sudah lahir, tertaut ke data anak" : g ? ` · ${g.weeks} minggu` : ""}
                  </p>
                </div>
                <ButtonLink variant="secondary" href={`/kader/anc/${p.id}`}>
                  Kunjungan ANC<span className="sr-only"> {p.motherName}</span>
                </ButtonLink>
              </Card>
            );
          })}
        </div>
        <Card className="p-6">
          <h2 className="mb-4 type-title">Tambah kehamilan</h2>
          <PregnancyForm maxDate={date} posyandu={options.map((p) => ({ id: p.id, name: p.name }))} />
        </Card>
      </div>
    </>
  );
}
