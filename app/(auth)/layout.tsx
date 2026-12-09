import type { ReactNode } from "react";
import { FeatureHighlights } from "@/components/auth/feature-highlights";
import { SiteNav } from "@/components/landing/site-nav";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ambient">
      <SiteNav appHref={null} />
      <div className="mx-auto flex w-full max-w-phone flex-col gap-8 px-4 py-6 lg:grid lg:max-w-page lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-16 lg:px-8 lg:py-12">
        <main className="flex flex-col gap-6">{children}</main>
        <FeatureHighlights />
      </div>
    </div>
  );
}
