import Link from "next/link";
import { signIn } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Masuk" };

export default function SignInPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Masuk</h1>
        <p className="type-body text-text-secondary">Untuk ibu, kader, dan bidan.</p>
      </div>
      <AuthForm action={signIn} submitLabel="Masuk" />
      <Link href="/lupa-sandi" className="-mt-2 inline-flex min-h-11 items-center self-start type-body-strong text-text-brand">
        Lupa kata sandi?
      </Link>
      <p className="type-body">
        Belum punya akun?{" "}
        <Link href="/daftar" className="inline-flex min-h-12 items-center type-body-strong text-text-brand underline">
          Daftar sebagai ibu
        </Link>
      </p>
      <p className="type-caption text-text-secondary">Akun kader dan bidan dibuat oleh admin.</p>
    </>
  );
}
