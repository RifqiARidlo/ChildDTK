import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth/require-role";
import { RECOVERY_COOKIE } from "@/lib/auth/site-url";
import { NewPasswordForm } from "../password-forms";

export const metadata = { title: "Kata sandi baru" };

/** Hanya setelah membuka tautan atur ulang dari email (sesi + cookie 10 menit). */
export default async function NewPasswordPage() {
  const [profile, jar] = await Promise.all([getProfile(), cookies()]);
  if (!profile || !jar.get(RECOVERY_COOKIE)) redirect("/lupa-sandi?gagal=1");
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Buat kata sandi baru</h1>
        <p className="type-body text-text-secondary">Untuk akun {profile.fullName}.</p>
      </div>
      <NewPasswordForm />
    </>
  );
}
