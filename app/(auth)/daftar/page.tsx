import Link from "next/link";
import { signUp } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Daftar" };

export default function SignUpPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Daftar sebagai ibu</h1>
        <p className="type-body text-text-secondary">Aplikasi masih uji coba. Pakai data contoh, bukan data asli.</p>
      </div>
      <AuthForm action={signUp} withName submitLabel="Daftar" />
      <p className="type-body">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="inline-flex min-h-12 items-center type-body-strong text-text-brand underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
