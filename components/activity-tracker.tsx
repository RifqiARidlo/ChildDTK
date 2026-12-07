"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { IDLE_AFTER_MS, SESSION_GAP_MS } from "@/lib/domain/activity";

const TICK_MS = 5000;
const FLUSH_EVERY_MS = 60_000;
const VISITOR_KEY = "st_pengunjung";
const SESSION_KEY = "st_sesi";

/** ID acak per perangkat (tanpa data pribadi), untuk menghitung pengunjung unik. */
function visitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Sesi = satu tab; dianggap baru setelah tidak aktif 30 menit. */
function sessionId(): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") as { id: string; at: number } | null;
    const id = saved && Date.now() - saved.at < SESSION_GAP_MS ? saved.id : crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, at: Date.now() }));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/**
 * Mencatat halaman yang dibuka dan lama waktu aktifnya (tab terlihat dan ada interaksi dalam 2 menit).
 * Tidak mengirim isi halaman, query, atau isian formulir. Ringan: satu detak per menit dan saat pindah halaman.
 */
export function ActivityTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const viewId = crypto.randomUUID();
    const visitor = visitorId();
    const session = sessionId();
    let active = 0;
    let sent = -1;
    let lastInput = Date.now();

    const send = () => {
      if (active === sent) return;
      sent = active;
      const body = JSON.stringify({ viewId, visitorId: visitor, sessionId: session, path: pathname, ms: active });
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: session, at: Date.now() }));
      } catch {
        // Penyimpanan diblokir: sesi tetap jalan di memori.
      }
      if (!navigator.sendBeacon?.("/api/kunjungan", new Blob([body], { type: "application/json" }))) {
        void fetch("/api/kunjungan", { method: "POST", body, keepalive: true }).catch(() => undefined);
      }
    };
    const onInput = () => {
      lastInput = Date.now();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") send();
    };
    const tick = window.setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - lastInput < IDLE_AFTER_MS) active += TICK_MS;
    }, TICK_MS);
    const flush = window.setInterval(send, FLUSH_EVERY_MS);
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    for (const e of events) window.addEventListener(e, onInput, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", send);
    send(); // catat kunjungan meski durasinya 0

    return () => {
      window.clearInterval(tick);
      window.clearInterval(flush);
      for (const e of events) window.removeEventListener(e, onInput);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", send);
      send();
    };
  }, [pathname]);

  return null;
}
