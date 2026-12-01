import type { ReactNode } from "react";
import { APP_NAME } from "@/config/app";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-phone flex-col">
      <header className="flex min-h-14 items-center gap-3 border-b border-border-default bg-bg-surface px-4">
        <span aria-hidden className="size-8 rounded-sm bg-action-primary" />
        <span className="type-title">{APP_NAME}</span>
      </header>
      <main className="flex flex-col gap-6 px-4 py-6">{children}</main>
    </div>
  );
}
