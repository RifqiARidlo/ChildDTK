import { PageHeader } from "@/components/kader/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/require-role";
import { independentMothers, posyanduStats } from "@/lib/db/queries/connections";
import { PosyanduForm } from "./posyandu-form";

export const metadata = { title: "Faskes & Posyandu" };

const COLUMNS = [
  ["faskes", "Akun faskes"],
  ["kader", "Kader"],
  ["bidan", "Bidan"],
  ["mothers", "Ibu terhubung"],
  ["children", "Anak"],
  ["pregnancies", "Kehamilan"],
  ["pending", "Permintaan menunggu"],
] as const;

export default async function FaskesPage() {
  await requireRole(["admin"]);
  const [places, independent] = await Promise.all([posyanduStats(), independentMothers()]);
  return (
    <>
      <PageHeader
        title="Faskes & Posyandu"
        subtitle="Admin pusat memantau semua Posyandu/faskes. Tiap Posyandu dikelola satu akun faskes yang menaungi kader dan bidannya."
        action={<ButtonLink href="/kader/akun">Kelola akun</ButtonLink>}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Posyandu/faskes", value: places.length, tone: "bg-bg-sea text-accent-sea" },
          { label: "Petugas (kader + bidan)", value: places.reduce((n, p) => n + p.kader + p.bidan, 0), tone: "bg-bg-olive text-accent-olive" },
          { label: "Ibu mandiri (belum terhubung)", value: independent, tone: "bg-bg-plum text-accent-plum" },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-4">
            <span className={`inline-flex size-12 items-center justify-center rounded-md type-heading ${s.tone}`}>{s.value}</span>
            <span className="type-small text-text-secondary">{s.label}</span>
          </Card>
        ))}
      </div>
      {places.length === 0 ? (
        <EmptyState title="Belum ada Posyandu" body="Tambahkan Posyandu/faskes pertama di bawah." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-4xl border-collapse text-left">
            <thead className="bg-bg-page type-label text-text-secondary">
              <tr className="border-b border-border-default">
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Posyandu/faskes
                </th>
                {COLUMNS.map(([, label]) => (
                  <th key={label} scope="col" className="px-4 py-2.5 text-right font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {places.map((p) => (
                <tr key={p.id} className="border-b border-border-default last:border-b-0">
                  <th scope="row" className="px-4 py-3">
                    <span className="block type-body-strong">{p.name}</span>
                    <span className="block type-small text-text-secondary">
                      {p.village} · {p.puskesmas}
                    </span>
                    {p.faskes === 0 && (
                      <span className="block type-small text-status-waspada-fg">Belum ada akun faskes</span>
                    )}
                  </th>
                  {COLUMNS.map(([key]) => (
                    <td key={key} className="px-4 py-3 text-right type-body">
                      {p[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Card className="max-w-4xl p-6">
        <h2 className="mb-1 type-heading">Tambah Posyandu/faskes</h2>
        <p className="mb-5 type-small text-text-secondary">
          Setelah ditambahkan, buat akun faskes-nya di Kelola akun (peran &quot;Faskes/Posyandu&quot;). Akun faskes lalu
          membuat akun kader dan bidan.
        </p>
        <PosyanduForm />
      </Card>
    </>
  );
}
