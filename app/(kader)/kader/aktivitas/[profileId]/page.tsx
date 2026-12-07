import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/kader/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { accountLog } from "@/lib/db/queries/activity";
import { profiles } from "@/lib/db/schema";
import { formatDuration, pageLabel } from "@/lib/domain/activity";
import { zId } from "@/lib/form";
import { roleLabel } from "../../akun/roles";
import { cell, formatDateTime, parseRange, RangeChips, Table } from "../shared";

export const metadata = { title: "Log akun" };

export default async function AccountLogPage({
  params,
  searchParams,
}: {
  params: Promise<{ profileId: string }>;
  searchParams: Promise<{ hari?: string }>;
}) {
  await requireRole(["admin"]);
  const { profileId } = await params;
  if (!zId.safeParse(profileId).success) notFound();
  const [person] = await db()
    .select({ fullName: profiles.fullName, role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, profileId));
  if (!person) notFound();
  const range = parseRange((await searchParams).hari);
  const rows = await accountLog(profileId, range);
  const total = rows.reduce((sum, r) => sum + r.durationMs, 0);
  return (
    <>
      <PageHeader
        title={`Log ${person.fullName}`}
        subtitle={`${roleLabel(person.role)} · ${rows.length} halaman dibuka · waktu aktif ${formatDuration(total)}`}
        action={
          <ButtonLink variant="secondary" href={`/kader/aktivitas?hari=${range}`}>
            Kembali ke aktivitas
          </ButtonLink>
        }
      />
      <RangeChips range={range} base={`/kader/aktivitas/${profileId}`} />
      {rows.length === 0 ? (
        <EmptyState title="Belum ada aktivitas" body="Akun ini belum membuka aplikasi pada rentang waktu ini." />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Waktu", "Halaman", "Waktu aktif"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={`${cell} whitespace-nowrap`}>{formatDateTime(r.startedAt)}</td>
                <th scope="row" className={`${cell} type-label`}>
                  {pageLabel(r.path)}
                </th>
                <td className={`${cell} whitespace-nowrap`}>{formatDuration(r.durationMs)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </>
  );
}
