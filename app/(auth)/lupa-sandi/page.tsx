import Link from "next/link";
import { Notice } from "@/components/ui/card";
import { ResetRequestForm } from "../password-forms";

export const metadata = { title: "Lupa kata sandi" };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-lg">Lupa kata sandi</h1>
        <p className="type-body text-text-secondary">Kami kirim tautan ke email Anda untuk membuat kata sandi baru.</p>
      </div>
      {gagal === "1" && <Notice tone="error">Tautan tidak berlaku atau sudah dipakai. Minta tautan baru.</Notice>}
      <ResetRequestForm />
      <p className="type-small text-text-secondary">
        Lupa email yang dipakai? Kader/bidan: hubungi admin. Ibu: tanyakan ke kader Posyandu, yang bisa meminta admin
        mengecek akun.
      </p>
      <Link href="/masuk" className="inline-flex min-h-12 items-center type-body-strong text-text-brand">
        ← Kembali ke Masuk
      </Link>
    </>
  );
}
