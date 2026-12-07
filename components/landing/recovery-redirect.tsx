"use client";

import { useEffect } from "react";

/**
 * Cadangan bila Supabase mengarahkan tautan email ke Site URL (beranda) karena /auth/pulih belum ada di daftar
 * Redirect URLs: teruskan fragmen token ke /auth/pulih.
 */
export function RecoveryRedirect() {
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("access_token=") || hash.includes("error_code=")) window.location.replace(`/auth/pulih${hash}`);
  }, []);
  return null;
}
