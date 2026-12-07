import { PurgeChildForm, RestoreChildForm } from "@/components/kader/archive-forms";
import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MANAGER_ROLES, requireRole } from "@/lib/auth/require-role";
import { formatDate } from "@/lib/date";
import { APP_TIME_ZONE } from "@/config/app";
import { listArchivedChildren } from "@/lib/db/queries/admin";
import { archiveReasonLabel } from "@/lib/domain/archive";

const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });

export const metadata = { title: "Arsip anak" };

export default async function ArchivePage() {
  const actor = await requireRole(MANAGER_ROLES);
  const isAdmin = actor.role === "admin";
  const rows = await listArchivedChildren(actor);
  return (
    <>
      <PageHeader
        title="Arsip anak"
        subtitle={
          isAdmin
            ? "Admin pusat. Anak yang dihapus kader/bidan disimpan di sini. Pulihkan bila keliru, atau hapus permanen."
            : "Anak Posyandu Anda yang dihapus kader/bidan. Pulihkan bila keliru; hapus permanen hanya oleh admin pusat."
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="Arsip kosong" body="Belum ada data anak yang dihapus." />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((r) => (
            <Card key={r.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-start md:justify-between">
              <div className="flex flex-col gap-1">
                <p className="type-body-strong">{r.name}</p>
                <p className="type-small text-text-secondary">
                  {r.sex === "L" ? "Laki-laki" : "Perempuan"} · lahir {formatDate(r.birthDate)} · ibu: {r.motherName} ·{" "}
                  {r.posyanduName ?? "tanpa Posyandu"}
                </p>
                <p className="type-small">
                  Dihapus {formatDate(localDate.format(r.archivedAt))} oleh {r.archivedByName ?? "—"} ·{" "}
                  {r.measurementCount} pengukuran tersimpan
                </p>
                <p className="type-small">Alasan: {archiveReasonLabel(r.archiveReason)}</p>
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <RestoreChildForm childId={r.id} childName={r.name} />
                {isAdmin && <PurgeChildForm childId={r.id} childName={r.name} />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
