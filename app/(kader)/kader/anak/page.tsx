import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/kader/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { formatDate, today } from "@/lib/date";
import { listChildren } from "@/lib/db/queries/kader";
import { ageMonths, daysBetween } from "@/lib/domain/age";

export const metadata = { title: "Daftar anak" };

export default async function ChildrenPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; dihapus?: string }>;
}) {
  const profile = await requireRole(STAFF_ROLES);
  const { q, dihapus } = await searchParams;
  const search = (typeof q === "string" ? q : "").trim().slice(0, 100);
  const rows = await listChildren(profile, search);
  const date = today();
  return (
    <>
      <PageHeader
        title="Daftar anak"
        subtitle={`${rows.length} anak · data contoh (fiktif)`}
        action={<ButtonLink href="/kader/anak/tambah">+ Tambah anak</ButtonLink>}
      />
      {dihapus === "1" && (
        <Notice tone="success">
          Data anak dihapus dari daftar dan disimpan di arsip. Admin bisa memulihkannya bila keliru.
        </Notice>
      )}
      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="min-w-60 flex-1">
          <TextField label="Cari nama anak" name="q" type="search" defaultValue={search} />
        </div>
        <Button type="submit" variant="secondary">
          Cari
        </Button>
      </form>
      {rows.length === 0 ? (
        <EmptyState
          title={search ? "Nama tidak ditemukan" : "Belum ada anak terdaftar"}
          body={search ? "Coba ejaan lain." : "Tambahkan anak untuk mulai mengukur."}
        />
      ) : (
        <>
          <Card className="md:hidden">
            <ul className="flex flex-col">
              {rows.map((child) => (
                <li key={child.id} className="border-b border-border-default last:border-b-0">
                  <Link href={`/kader/anak/${child.id}`} className="flex items-center gap-3 p-4">
                    <span className="flex flex-1 flex-col">
                      <span className="type-body-strong">{child.name}</span>
                      <span className="type-small text-text-secondary">
                        {child.sex === "L" ? "Laki-laki" : "Perempuan"} ·{" "}
                        {ageMonths(daysBetween(child.birthDate, date))} bln · lahir {formatDate(child.birthDate)}
                      </span>
                      <span className="type-small text-text-secondary">Ibu: {child.motherName}</span>
                    </span>
                    <ChevronRight aria-hidden className="size-5 text-text-secondary" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="relative overflow-x-auto max-md:hidden">
            <table className="w-full min-w-2xl border-collapse text-left">
              <thead className="bg-bg-page type-label text-text-secondary">
                <tr className="border-b border-border-default">
                  {["Nama anak", "Jenis kelamin", "Tanggal lahir", "Usia", "Nama ibu", "Aksi"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((child) => (
                  <tr key={child.id} className="border-b border-border-default last:border-b-0">
                    <th scope="row" className="px-4 py-2.5 type-body-strong">
                      <span className="flex items-center gap-3">
                        <Avatar name={child.name} sex={child.sex} />
                        {child.name}
                      </span>
                    </th>
                    <td className="px-4 py-2.5 type-small">{child.sex === "L" ? "Laki-laki" : "Perempuan"}</td>
                    <td className="px-4 py-2.5 type-small">{formatDate(child.birthDate)}</td>
                    <td className="px-4 py-2.5 type-small">{ageMonths(daysBetween(child.birthDate, date))} bln</td>
                    <td className="px-4 py-2.5 type-small">{child.motherName}</td>
                    <td className="px-4 py-2.5">
                      <ButtonLink variant="ghost" href={`/kader/anak/${child.id}`}>
                        Buka<span className="sr-only"> {child.name}</span>
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
