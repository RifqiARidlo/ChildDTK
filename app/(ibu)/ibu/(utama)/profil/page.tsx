import { Baby, Building2, HeartPulse, KeyRound, LogOut, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { GuideButton } from "@/components/guide/guide-tour";
import { BrandBar, TitleBar } from "@/components/ibu/app-bar";
import { HeadingIcon } from "@/components/ibu/hero";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireMother } from "@/lib/auth/require-role";
import { supabaseServer } from "@/lib/auth/server";
import { formatDate, localDate, today } from "@/lib/date";
import { myConnection } from "@/lib/db/queries/connections";
import { activePregnancy, listMyChildren } from "@/lib/db/queries/ibu";
import { listPosyandu } from "@/lib/db/queries/kader";
import { ageMonths, daysBetween, gestationalAge } from "@/lib/domain/age";
import { CancelRequestForm, ConnectForm, LeaveForm } from "./profile-forms";

export const metadata = { title: "Profil" };

const ROW = "flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-bg-page";

/** Satu tempat untuk akun ibu: data anak, koneksi Posyandu (D-033), kata sandi, panduan, keluar. */
export default async function ProfilePage() {
  const profile = await requireMother();
  const supabase = await supabaseServer();
  const [{ data: auth }, kids, pregnancy, connection, places] = await Promise.all([
    supabase.auth.getUser(),
    listMyChildren(profile.id),
    activePregnancy(profile.id),
    myConnection(profile.id),
    listPosyandu(),
  ]);
  const date = today();
  const gestation = pregnancy && gestationalAge(pregnancy.lmpDate, date);
  const { connected, latest } = connection;
  const pending = latest?.status === "pending" ? latest : null;

  return (
    <>
      <BrandBar />
      <TitleBar title="Profil" subtitle="Akun, data anak, dan Posyandu Ibu." />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 lg:px-8">
        <Card className="flex items-center gap-4 p-4 lg:p-5">
          <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-bg-sea text-accent-sea">
            <UserRound aria-hidden className="size-7" />
          </span>
          <div className="min-w-0">
            <p className="type-title">{profile.fullName}</p>
            <p className="truncate type-small text-text-secondary">{auth.user?.email}</p>
            <p className="type-small text-text-secondary">
              {kids.length > 0 && gestation
                ? "Ibu balita + sedang hamil"
                : profile.onboardingTrack === "hamil"
                  ? "Ibu hamil"
                  : "Ibu balita"}
            </p>
          </div>
        </Card>

        <Card className="flex flex-col gap-3 p-4 lg:p-5">
          <h2 className="flex items-center gap-2 type-title">
            <HeadingIcon tone="sea">
              <Baby className="size-5" />
            </HeadingIcon>
            Anak saya
          </h2>
          {kids.length === 0 ? (
            <p className="type-small text-text-secondary">Belum ada data anak.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border-default">
              {kids.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2.5">
                  <Avatar name={c.name} sex={c.sex} />
                  <div className="min-w-0 flex-1">
                    <p className="type-body-strong">{c.name}</p>
                    <p className="type-small text-text-secondary">
                      {ageMonths(daysBetween(c.birthDate, date))} bulan · {c.sex === "L" ? "Laki-laki" : "Perempuan"} · lahir{" "}
                      {formatDate(c.birthDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <ButtonLink variant="secondary" href="/ibu/onboarding?jalur=balita" className="self-start">
            <Plus aria-hidden className="size-5" />
            Tambah anak
          </ButtonLink>
        </Card>

        <Card className="flex flex-col gap-3 p-4 lg:p-5">
          <h2 className="flex items-center gap-2 type-title">
            <HeadingIcon tone="plum">
              <HeartPulse className="size-5" />
            </HeadingIcon>
            Kehamilan
          </h2>
          {gestation ? (
            <p className="rounded-md bg-bg-plum p-3 type-body">
              Minggu ke-{gestation.weeks} · trimester {gestation.trimester} · perkiraan lahir{" "}
              {formatDate(gestation.dueDate)}
            </p>
          ) : (
            <p className="type-small text-text-secondary">
              Sedang hamil lagi? Tambahkan data kehamilan; data anak tetap tersimpan dan Ibu bisa berpindah tampilan
              di Beranda.
            </p>
          )}
          <ButtonLink variant="secondary" href="/ibu/onboarding?jalur=hamil" className="self-start">
            {gestation ? "Ubah HPHT" : <><Plus aria-hidden className="size-5" />Tambah data kehamilan</>}
          </ButtonLink>
        </Card>

        <Card className="flex flex-col gap-3 p-4 lg:p-5">
          <h2 className="flex items-center gap-2 type-title">
            <HeadingIcon tone="mint">
              <Building2 className="size-5" />
            </HeadingIcon>
            Posyandu
          </h2>
          {connected ? (
            <>
              <p className="rounded-md bg-bg-sea p-3 type-body">
                Terhubung ke <span className="type-body-strong">{connected.name}</span>
                {connected.village && ` · ${connected.village}`}. Hasil timbang dan ukur dari kader/bidan tampil di
                aplikasi Ibu.
              </p>
              <LeaveForm />
            </>
          ) : pending ? (
            <>
              <p className="rounded-md bg-bg-warm p-3 type-body">
                Menunggu persetujuan dari <span className="type-body-strong">{pending.posyanduName}</span> (dikirim{" "}
                {formatDate(localDate(pending.createdAt))}). Kader atau bidan di sana yang menyetujui.
              </p>
              <CancelRequestForm id={pending.id} />
            </>
          ) : (
            <>
              <p className="type-small text-text-secondary">
                Ibu bisa memakai aplikasi tanpa Posyandu. Bila terhubung, kader/bidan bisa mencatat hasil timbang anak Ibu
                dan hasilnya tampil di sini.
              </p>
              {latest?.status === "rejected" && (
                <p className="rounded-md bg-bg-warm p-3 type-small">
                  Permintaan ke {latest.posyanduName} belum disetujui. Tanyakan ke kader, atau pilih Posyandu lain.
                </p>
              )}
              <ConnectForm
                posyandu={places.map((p) => ({ id: p.id, label: `${p.name} · ${p.village}` }))}
              />
            </>
          )}
        </Card>

        <Card className="flex flex-col overflow-hidden p-0">
          <h2 className="px-4 pt-4 pb-2 type-title lg:px-5">Akun</h2>
          <Link href="/ganti-sandi" className={ROW}>
            <KeyRound aria-hidden className="size-5 text-text-brand" />
            <span className="flex-1 type-body">Ganti kata sandi</span>
          </Link>
          <GuideButton unstyled className={`${ROW} border-t border-border-default type-body [&>svg]:text-text-brand`} />
          <form action={signOut} className="border-t border-border-default">
            <button type="submit" className={`${ROW} type-body text-action-primary`}>
              <LogOut aria-hidden className="size-5" />
              Keluar
            </button>
          </form>
        </Card>
      </main>
    </>
  );
}
