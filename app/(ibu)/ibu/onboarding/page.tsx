import { signOut } from "@/app/(auth)/actions";
import { BrandBar } from "@/components/ibu/app-bar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-role";
import { today } from "@/lib/date";
import { ChildForm, PregnancyForm } from "./onboarding-forms";

export const metadata = { title: "Mulai" };

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ jalur?: string }> }) {
  const profile = await requireRole(["ibu"]);
  const { jalur } = await searchParams;
  return (
    <>
      <BrandBar />
      <main className="flex flex-col gap-4 px-4 py-5">
        <div className="flex flex-col gap-1">
          <h1 className="type-heading-lg">Halo, {profile.fullName}</h1>
          <p className="type-body text-text-secondary">
            {jalur ? "Isi data berikut. Pakai data contoh, bukan data asli." : "Pilih yang sesuai dengan Anda sekarang."}
          </p>
        </div>
        {jalur === "balita" && (
          <Card>
            <ChildForm maxDate={today()} />
          </Card>
        )}
        {jalur === "hamil" && (
          <Card>
            <PregnancyForm maxDate={today()} />
          </Card>
        )}
        {jalur !== "balita" && jalur !== "hamil" ? (
          <>
            <Card tone="subtle" className="flex flex-col gap-3 p-4">
              <h2 className="type-title">Saya ibu balita</h2>
              <p className="type-body">Belajar gizi, resep MP-ASI, dan catat makan sesuai usia anak.</p>
              <ButtonLink href="/ibu/onboarding?jalur=balita">Pilih jalur ibu balita</ButtonLink>
            </Card>
            <Card tone="warm" className="flex flex-col gap-3 p-4">
              <h2 className="type-title">Saya sedang hamil</h2>
              <p className="type-body">Materi per trimester dan pengingat kontrol kehamilan.</p>
              <ButtonLink href="/ibu/onboarding?jalur=hamil">Pilih jalur ibu hamil</ButtonLink>
            </Card>
            <p className="rounded-md border border-border-default bg-bg-surface p-3 type-small">
              <span className="type-body-strong">Hamil sambil mengasuh balita?</span> Pilih salah satu dulu. Setelah itu
              tambahkan yang lain lewat menu Profil; Beranda akan menampilkan keduanya.
            </p>
          </>
        ) : (
          <ButtonLink variant="ghost" href="/ibu/onboarding">
            Ganti jalur
          </ButtonLink>
        )}
        {profile.onboardingTrack ? (
          <ButtonLink variant="ghost" href="/ibu/beranda">
            Kembali ke Beranda
          </ButtonLink>
        ) : (
          <form action={signOut}>
            <Button type="submit" variant="ghost" className="w-full">
              Keluar
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
