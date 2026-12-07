import { Clock, Eye, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/kader/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/require-role";
import {
  activityByAccount,
  activityByDay,
  activityByRole,
  activitySummary,
  pruneActivity,
  topPages,
} from "@/lib/db/queries/activity";
import { formatDuration, pageLabel, RETENTION_DAYS } from "@/lib/domain/activity";
import { roleLabel } from "../akun/roles";
import { cell, formatDateTime, formatDay, parseRange, RangeChips, Table } from "./shared";

export const metadata = { title: "Aktivitas pengguna" };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ hari?: string }> }) {
  await requireRole(["admin"]);
  const range = parseRange((await searchParams).hari);
  await pruneActivity();
  const [summary, byDay, byRole, accounts, pages] = await Promise.all([
    activitySummary(range),
    activityByDay(range),
    activityByRole(range),
    activityByAccount(range),
    topPages(range),
  ]);
  const perSession = summary.sessions ? summary.totalMs / summary.sessions : 0;
  const stats = [
    { label: "Pengunjung unik (perangkat)", value: String(summary.visitors), Icon: Users },
    { label: "Akun yang masuk", value: String(summary.accounts), Icon: UserCheck },
    { label: "Halaman dibuka", value: String(summary.views), Icon: Eye },
    { label: "Rata-rata waktu aktif per sesi", value: formatDuration(perSession), Icon: Clock },
  ];

  return (
    <>
      <PageHeader
        title="Aktivitas pengguna"
        subtitle={`Khusus admin. Waktu aktif = tab terbuka dan ada interaksi dalam 2 menit. Log disimpan ${RETENTION_DAYS} hari; isi formulir dan data kesehatan tidak dicatat.`}
      />
      <RangeChips range={range} base="/kader/aktivitas" />
      {summary.views === 0 ? (
        <EmptyState title="Belum ada kunjungan" body="Data muncul setelah aplikasi dibuka di versi produksi." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(({ Icon, ...s }) => (
              <Card key={s.label} className="flex items-start justify-between gap-2 p-4">
                <div className="flex flex-col-reverse gap-1">
                  <p className="type-small text-text-secondary">{s.label}</p>
                  <p className="type-display text-text-brand">{s.value}</p>
                </div>
                <span aria-hidden className="inline-flex size-10 items-center justify-center rounded-full bg-bg-subtle">
                  <Icon className="size-5 text-action-primary" />
                </span>
              </Card>
            ))}
          </div>
          <p className="type-small text-text-secondary">
            Total {summary.sessions} sesi, waktu aktif {formatDuration(summary.totalMs)}. Pengunjung dihitung per perangkat
            (ID acak), jadi satu orang di dua perangkat terhitung dua.
          </p>

          <section className="flex flex-col gap-3">
            <h2 className="type-heading">Log per akun ({accounts.length})</h2>
            <Card className="overflow-hidden">
              <Table head={["Nama", "Peran", "Terakhir aktif", "Sesi", "Halaman", "Total waktu aktif", "Log"]}>
                {accounts.map((a) => (
                  <tr key={a.profileId}>
                    <th scope="row" className={`${cell} type-body-strong`}>
                      {a.fullName}
                    </th>
                    <td className={cell}>{roleLabel(a.role)}</td>
                    <td className={`${cell} whitespace-nowrap`}>{formatDateTime(a.lastSeen)}</td>
                    <td className={cell}>{a.sessions}</td>
                    <td className={cell}>{a.views}</td>
                    <td className={`${cell} whitespace-nowrap`}>{formatDuration(a.totalMs)}</td>
                    <td className={cell}>
                      <Link
                        href={`/kader/aktivitas/${a.profileId}?hari=${range}`}
                        className="inline-flex min-h-11 items-center type-label text-action-primary"
                      >
                        Lihat<span className="sr-only"> log {a.fullName}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </Table>
            </Card>
          </section>

          <div className="grid gap-6 2xl:grid-cols-2">
            <section className="flex flex-col gap-3">
              <h2 className="type-heading">Per peran</h2>
              <Card className="overflow-hidden">
                <Table head={["Peran", "Pengunjung", "Sesi", "Halaman", "Waktu aktif"]}>
                  {byRole.map((r) => (
                    <tr key={r.role}>
                      <th scope="row" className={`${cell} type-label`}>
                        {r.role === "tamu" ? "Belum masuk" : roleLabel(r.role)}
                      </th>
                      <td className={cell}>{r.visitors}</td>
                      <td className={cell}>{r.sessions}</td>
                      <td className={cell}>{r.views}</td>
                      <td className={`${cell} whitespace-nowrap`}>{formatDuration(r.totalMs)}</td>
                    </tr>
                  ))}
                </Table>
              </Card>
            </section>
            <section className="flex flex-col gap-3">
              <h2 className="type-heading">Halaman terpopuler</h2>
              <Card className="overflow-hidden">
                <Table head={["Halaman", "Dibuka", "Pengunjung", "Rata-rata waktu"]}>
                  {pages.map((p) => (
                    <tr key={p.path}>
                      <th scope="row" className={`${cell} type-label`}>
                        {pageLabel(p.path)}
                      </th>
                      <td className={cell}>{p.views}</td>
                      <td className={cell}>{p.visitors}</td>
                      <td className={`${cell} whitespace-nowrap`}>{formatDuration(p.avgMs)}</td>
                    </tr>
                  ))}
                </Table>
              </Card>
            </section>
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="type-heading">Per hari</h2>
            <Card className="overflow-hidden">
              <Table head={["Tanggal", "Pengunjung", "Sesi", "Halaman", "Waktu aktif"]}>
                {byDay.map((d) => (
                  <tr key={d.day}>
                    <th scope="row" className={`${cell} type-label whitespace-nowrap`}>
                      {formatDay(d.day)}
                    </th>
                    <td className={cell}>{d.visitors}</td>
                    <td className={cell}>{d.sessions}</td>
                    <td className={cell}>{d.views}</td>
                    <td className={`${cell} whitespace-nowrap`}>{formatDuration(d.totalMs)}</td>
                  </tr>
                ))}
              </Table>
            </Card>
          </section>
        </>
      )}
    </>
  );
}
