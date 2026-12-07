import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfile, homeFor } from "@/lib/auth/require-role";
import { ChangePasswordForm } from "../password-forms";

export const metadata = { title: "Ganti kata sandi" };

export default async function ChangePasswordPage() {
  const profile = await getProfile();
  if (!profile) redirect("/masuk");
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Ganti kata sandi</h1>
        <p className="type-body text-text-secondary">Akun {profile.fullName}.</p>
      </div>
      <ChangePasswordForm />
      <Link href={homeFor(profile.role)} className="inline-flex min-h-12 items-center type-body-strong text-text-brand">
        ← Kembali ke aplikasi
      </Link>
    </>
  );
}
