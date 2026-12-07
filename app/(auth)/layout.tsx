import type { ReactNode } from "react";
import { FeatureHighlights } from "@/components/auth/feature-highlights";
import { BrandMark } from "@/components/ui/brand-mark";
import { APP_NAME } from "@/config/app";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-phone flex-col lg:max-w-page">
      <header className="flex min-h-14 items-center gap-3 border-b border-border-default bg-bg-surface px-4 lg:border-0 lg:bg-transparent lg:px-8 lg:pt-6">
        <BrandMark />
        <span className="type-title">{APP_NAME}</span>
      </header>
      <div className="flex flex-col gap-8 px-4 py-6 lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-16 lg:px-8 lg:py-12">
        <main className="flex flex-col gap-6">{children}</main>
        <FeatureHighlights />
      </div>
    </div>
  );
}
