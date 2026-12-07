import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MANAGER_ROLES, requireRole } from "@/lib/auth/require-role";
import { assignableRoles, canManage, canSendReset } from "@/lib/domain/accounts";
import { listAccounts } from "@/lib/db/queries/admin";
import { listPosyandu } from "@/lib/db/queries/kader";
import { AccountRowForm, ResetLinkForm, CreateAccountForm } from "./account-forms";
import { roleLabel } from "./roles";

export const metadata = { title: "Kelola akun" };

export default async function AccountsPage() {
  const actor = await requireRole(MANAGER_ROLES);
  const [accounts, places] = await Promise.all([listAccounts(actor), listPosyandu()]);
  const isAdmin = actor.role === "admin";
  const posyandu = places
    .filter((p) => isAdmin || p.id === actor.posyanduId)
    .map((p) => ({ id: p.id, name: p.name }));
  const roles = assignableRoles(actor);
  return (
    <>
      <PageHeader
        title="Kelola akun"
        subtitle={
          isAdmin
            ? "Admin pusat: buat akun faskes/Posyandu, kader, bidan, ibu, atau admin lain, lalu atur peran dan Posyandu-nya."
            : `Akun faskes ${posyandu[0]?.name ?? ""}: buat dan atur akun kader dan bidan, serta kirim tautan atur sandi untuk kader, bidan, dan ibu yang terhubung ke Posyandu Anda.`
        }
      />
      <Card className="max-w-3xl p-6">
        <h2 className="mb-1 type-heading">Buat akun</h2>
        <p className="mb-5 type-small text-text-secondary">
          Supabase mengirim email konfirmasi ke alamat ini. Akun bisa dipakai setelah tautannya dibuka.
        </p>
        <CreateAccountForm posyandu={posyandu} roles={roles} lockPosyandu={!isAdmin} />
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
                      {a.id === actor.id && <span className="block type-small text-text-secondary">Akun Anda</span>}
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
                      {a.id !== actor.id && (canManage(actor, a) || canSendReset(actor, a)) ? (
                        <>
                          {canManage(actor, a) ? (
                            <AccountRowForm
                              id={a.id}
                              name={a.fullName}
                              role={a.role}
                              posyanduId={a.posyanduId}
                              posyandu={posyandu}
                              roles={roles}
                              lockPosyandu={!isAdmin}
                            />
                          ) : (
                            <span className="block type-small text-text-secondary">Ibu terhubung ke Posyandu Anda</span>
                          )}
                          {a.email && canSendReset(actor, a) && <ResetLinkForm id={a.id} name={a.fullName} />}
                        </>
                      ) : (
                        <span className="type-small text-text-secondary">
                          {a.id === actor.id ? "Ganti sandi lewat menu Ganti kata sandi." : "Dikelola admin pusat."}
                        </span>
                      )}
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
