import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { formatDate, localDate, today } from "@/lib/date";
import { listRequests } from "@/lib/db/queries/connections";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { DecideForm } from "./decide-form";

export const metadata = { title: "Permintaan terhubung" };

export default async function RequestsPage() {
  const actor = await requireRole(STAFF_ROLES);
  const rows = await listRequests(actor);
  const pending = rows.filter((r) => r.status === "pending");
  const decided = rows.filter((r) => r.status !== "pending");
  const date = today();
  return (
    <>
      <PageHeader
        title="Permintaan terhubung"
        subtitle="Ibu yang memakai aplikasi meminta terhubung ke Posyandu. Setujui bila ibu memang warga wilayah Anda; anak-anaknya lalu masuk Daftar anak dan hasil ukur tampil di aplikasi ibu."
      />
      {pending.length === 0 ? (
        <EmptyState title="Tidak ada permintaan yang menunggu" body="Ibu mengirim permintaan dari halaman Profil di aplikasinya." />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {pending.map((r) => (
            <Card key={r.id} className="flex flex-col gap-3 p-4 lg:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="type-title">{r.motherName}</h2>
                  <p className="type-small text-text-secondary">
                    {r.motherEmail ?? "—"} · {r.motherTrack === "hamil" ? "Ibu hamil" : "Ibu balita"}
                  </p>
                </div>
                <StatusBadge status="info">Menunggu</StatusBadge>
              </div>
              <dl className="grid gap-1 type-small">
                <div className="flex gap-2">
                  <dt className="text-text-secondary">Ke</dt>
                  <dd className="type-body-strong">{r.posyanduName}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-text-secondary">Dikirim</dt>
                  <dd>{formatDate(localDate(r.createdAt))}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-text-secondary">Anak</dt>
                  <dd>
                    {r.children.length === 0
                      ? "Belum ada data anak"
                      : r.children
                          .map((c) => `${c.name} (${ageMonths(daysBetween(c.birthDate, date))} bln)`)
                          .join(", ")}
                  </dd>
                </div>
                {r.note && (
                  <div className="flex gap-2">
                    <dt className="text-text-secondary">Catatan</dt>
                    <dd>{r.note}</dd>
                  </div>
                )}
              </dl>
              <DecideForm id={r.id} name={r.motherName} />
            </Card>
          ))}
        </div>
      )}
      {decided.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-heading">Riwayat keputusan</h2>
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-xl border-collapse text-left">
              <thead className="bg-bg-page type-label text-text-secondary">
                <tr className="border-b border-border-default">
                  {["Ibu", "Posyandu", "Status", "Diputuskan"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {decided.map((r) => (
                  <tr key={r.id} className="border-b border-border-default last:border-b-0">
                    <th scope="row" className="px-4 py-2.5 type-body-strong">
                      {r.motherName}
                    </th>
                    <td className="px-4 py-2.5 type-small">{r.posyanduName}</td>
                    <td className="px-4 py-2.5">
                      <span className="type-small">{r.status === "accepted" ? "Disetujui" : "Ditolak"}</span>
                    </td>
                    <td className="px-4 py-2.5 type-small">{r.decidedAt ? formatDate(localDate(r.decidedAt)) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </section>
      )}
    </>
  );
}
