import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/require-role";
import { listAccounts } from "@/lib/db/queries/admin";
import { listPosyandu } from "@/lib/db/queries/kader";
import { AccountRowForm, ResetLinkForm, CreateAccountForm } from "./account-forms";
import { roleLabel } from "./roles";

export const metadata = { title: "Kelola akun" };

export default async function AccountsPage() {
  const admin = await requireRole(["admin"]);
  const [accounts, places] = await Promise.all([listAccounts(), listPosyandu()]);
  const posyandu = places.map((p) => ({ id: p.id, name: p.name }));
  return (
    <>
      <PageHeader
        title="Kelola akun"
        subtitle="Khusus admin. Buat akun kader, bidan, ibu, atau admin lain, lalu atur peran dan Posyandu-nya."
      />
      <Card className="max-w-3xl p-6">
        <h2 className="mb-1 type-heading">Buat akun</h2>
        <p className="mb-5 type-small text-text-secondary">
          Supabase mengirim email konfirmasi ke alamat ini. Akun bisa dipakai setelah tautannya dibuka.
        </p>
        <CreateAccountForm posyandu={posyandu} />
      </Card>
      <section className="flex flex-col gap-3">
        <h2 className="type-heading">Daftar akun ({accounts.length})</h2>
        {accounts.length === 0 ? (
          <EmptyState title="Belum ada akun" />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-3xl border-collapse text-left">
              <thead className="bg-bg-page type-label text-text-secondary">
                <tr className="border-b border-border-default">
                  {["Nama", "Email", "Peran saat ini", "Ubah peran & Posyandu"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.id} className="border-b border-border-default align-top last:border-b-0">
                    <th scope="row" className="px-4 py-3 type-body-strong">
                      {a.fullName}
                      {a.id === admin.id && <span className="block type-small text-text-secondary">Akun Anda</span>}
                    </th>
                    <td className="px-4 py-3 type-small">
                      {a.email ?? "—"}
                      {!a.confirmed && <span className="block text-text-secondary">Email belum dikonfirmasi</span>}
                    </td>
                    <td className="px-4 py-3 type-small">
                      {roleLabel(a.role)}
                      {a.posyanduName && <span className="block text-text-secondary">{a.posyanduName}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <AccountRowForm
                        id={a.id}
                        name={a.fullName}
                        role={a.role}
                        posyanduId={a.posyanduId}
                        posyandu={posyandu}
                        isSelf={a.id === admin.id}
                      />
                      {a.email && <ResetLinkForm id={a.id} name={a.fullName} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>
    </>
  );
}
