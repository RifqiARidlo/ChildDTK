"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { APP_NAME } from "@/config/app";
import { INTRO_KEY } from "./intro-key";

/** Lama animasi (lihat .intro-splash di globals.css) + sedikit cadangan sebelum elemen dibuang. */
const TOTAL_MS = 1900;

/**
 * Animasi intro saat beranda pertama kali dibuka dalam satu sesi (D-039). Hanya transform + opacity; tidak
 * memengaruhi tata letak (fixed, pointer-events: none) dan tidak tampil bila prefers-reduced-motion.
 */
export function IntroSplash() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Penyimpanan sesi diblokir: intro tetap tampil sekali di halaman ini.
    }
    const timer = window.setTimeout(() => {
      // Navigasi berikutnya ke beranda (tanpa muat ulang) langsung tanpa intro.
      document.documentElement.dataset.intro = "skip";
      setDone(true);
    }, TOTAL_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (done) return null;
  return (
    <div aria-hidden className="intro-splash bg-ambient">
      <div className="intro-stage">
        <span className="intro-halo" />
        <span className="intro-arc" />
        <span className="intro-leaf" />
        <span className="intro-leaf" />
        <span className="intro-leaf" />
        <Image src="/logo-512.webp" alt="" width={512} height={512} priority className="intro-logo" />
      </div>
      <p className="intro-title type-display text-text-brand">{APP_NAME}</p>
      <p className="intro-tagline type-body text-text-secondary">Gizi seimbang untuk ibu dan anak</p>
    </div>
  );
}
