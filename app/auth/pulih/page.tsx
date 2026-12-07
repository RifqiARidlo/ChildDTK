"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Penerima tautan atur ulang sandi (alur implicit): token ada di fragmen URL yang tidak pernah sampai ke server,
 * jadi dibaca di sini lalu dikirim ke /auth/pulih/sesi untuk dijadikan sesi (cookie httpOnly).
 */
export default function RecoverPage() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    // Hapus token dari bilah alamat dan riwayat.
    window.history.replaceState(null, "", window.location.pathname);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    if (!accessToken || !refreshToken || params.get("error")) {
      router.replace("/lupa-sandi?gagal=1");
      return;
    }
    fetch("/auth/pulih/sesi", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accessToken, refreshToken, type: params.get("type") }),
    })
      .then((r) => {
        if (!r.ok) throw new Error("sesi");
        router.replace(params.get("type") === "recovery" ? "/sandi-baru" : "/mulai");
      })
      .catch(() => setFailed(true));
  }, [router]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col justify-center gap-3 px-4">
      {failed ? (
        <>
          <p className="type-body">Tautan tidak bisa dipakai. Minta tautan baru.</p>
          <Link href="/lupa-sandi" className="inline-flex min-h-12 items-center type-body-strong text-text-brand">
            Lupa kata sandi
          </Link>
        </>
      ) : (
        <p role="status" className="type-body">
          Memeriksa tautan…
        </p>
      )}
    </main>
  );
}
