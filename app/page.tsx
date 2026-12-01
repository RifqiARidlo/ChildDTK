import { redirect } from "next/navigation";
import { getProfile, homeFor } from "@/lib/auth/require-role";

export default async function RootPage() {
  const profile = await getProfile();
  redirect(profile ? homeFor(profile.role) : "/masuk");
}
