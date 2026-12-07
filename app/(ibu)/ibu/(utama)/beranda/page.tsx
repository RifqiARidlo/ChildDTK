import { signOut } from "@/app/(auth)/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { requireMother } from "@/lib/auth/require-role";
import { BalitaHome } from "./balita-home";
import { HamilHome } from "./hamil-home";
import { GuideButton } from "@/components/guide/guide-tour";

export const metadata = { title: "Beranda" };

export default async function HomePage() {
  const profile = await requireMother();
  return (
    <>
      {profile.onboardingTrack === "hamil" ? <HamilHome profile={profile} /> : <BalitaHome profile={profile} />}
      <footer className="grid grid-cols-2 gap-2 px-4 pb-6 lg:flex lg:px-8">
        <ButtonLink variant="ghost" href="/ibu/onboarding">
          Tambah anak / ganti jalur
        </ButtonLink>
        <ButtonLink variant="ghost" href="/ganti-sandi">
          Ganti kata sandi
        </ButtonLink>
        <GuideButton className="justify-center lg:hidden" />
        <form action={signOut} className="grid lg:hidden">
          <Button type="submit" variant="ghost">
            Keluar
          </Button>
        </form>
      </footer>
    </>
  );
}
