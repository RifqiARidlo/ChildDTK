import { DualFocus } from "@/components/ibu/dual-focus";
import { requireMother } from "@/lib/auth/require-role";
import { motherSituation } from "@/lib/db/queries/ibu";
import { BalitaHome } from "./balita-home";
import { HamilHome } from "./hamil-home";

export const metadata = { title: "Beranda" };

export default async function HomePage() {
  const profile = await requireMother();
  const situation = await motherSituation(profile.id);
  const dual = situation.children.length > 0 && situation.pregnancy !== null;
  const banner = dual ? <DualFocus situation={situation} focus={profile.onboardingTrack} /> : null;
  return profile.onboardingTrack === "hamil" ? (
    <HamilHome profile={profile} dual={banner} />
  ) : (
    <BalitaHome profile={profile} dual={banner} />
  );
}
