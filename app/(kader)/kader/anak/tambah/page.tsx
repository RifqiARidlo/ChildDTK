import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { today } from "@/lib/date";
import { listPosyandu } from "@/lib/db/queries/kader";
import { ChildForm } from "./child-form";

export const metadata = { title: "Tambah anak" };

export default async function AddChildPage() {
  const profile = await requireRole(STAFF_ROLES);
  const options = (await listPosyandu()).filter((p) => profile.role === "admin" || p.id === profile.posyanduId);
  return (
    <>
      <PageHeader title="Tambah anak" subtitle="Usia 0–59 bulan. Pakai data contoh, bukan data asli." />
      <Card className="max-w-2xl p-6">
        <ChildForm maxDate={today()} posyandu={options.map((p) => ({ id: p.id, name: p.name }))} />
      </Card>
    </>
  );
}
