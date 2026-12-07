import { requireMother } from "@/lib/auth/require-role";
import { BalitaHome } from "./balita-home";
import { HamilHome } from "./hamil-home";

export const metadata = { title: "Beranda" };

export default async function HomePage() {
  const profile = await requireMother();
  return profile.onboardingTrack === "hamil" ? <HamilHome profile={profile} /> : <BalitaHome profile={profile} />;
}
