import { redirect } from "next/navigation";
import { getProfile, homeFor } from "@/lib/auth/require-role";

/** Tujuan setelah masuk/daftar: arahkan ke beranda sesuai peran. */
export default async function StartPage() {
  const profile = await getProfile();
  redirect(profile ? homeFor(profile.role) : "/masuk");
}
