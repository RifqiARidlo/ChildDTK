import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ActivityTracker } from "@/components/activity-tracker";
import { APP_NAME } from "@/config/app";
import "./globals.css";
import { INTRO_SKIP_SCRIPT } from "@/components/landing/intro-key";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: "Edukasi gizi ibu dan anak serta skrining pertumbuhan balita.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <head>
        {/* D-039: intro beranda hanya sekali per sesi; diputuskan sebelum halaman tergambar (tanpa kedip). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SKIP_SCRIPT }} />
      </head>
      <body className="bg-ambient">
        {children}
        <ActivityTracker />
      </body>
    </html>
  );
}
