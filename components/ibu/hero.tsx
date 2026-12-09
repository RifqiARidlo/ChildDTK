import type { ReactNode } from "react";

/** Sapaan beranda berlatar gradasi merek, dengan bulatan dekoratif ringan (CSS saja). */
export function Hero({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl bg-hero p-5 shadow-card text-text-on-primary lg:col-span-2 lg:flex-row lg:items-end lg:justify-between lg:p-8">
      <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-text-on-hero opacity-15" />
      <span aria-hidden className="pointer-events-none absolute -bottom-16 right-24 size-32 rounded-full bg-border-brand opacity-60" />
      <span aria-hidden className="pointer-events-none absolute -right-5 -top-5 size-16 rounded-full bg-accent-highlight" />
      <div className="relative flex flex-col gap-1">
        <h1 className="type-heading-lg lg:type-hero">{title}</h1>
        <p className="type-body text-text-on-hero">{subtitle}</p>
      </div>
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/** Ikon kecil berwarna di depan judul kartu. */
export function HeadingIcon({ tone, children }: { tone: "oat" | "mint" | "plum" | "sea"; children: ReactNode }) {
  // Bukan warna status gizi, supaya ikon hiasan tidak terbaca sebagai status.
  const bg = {
    oat: "bg-bg-olive text-accent-olive",
    mint: "bg-bg-subtle text-text-brand",
    plum: "bg-bg-plum text-accent-plum",
    sea: "bg-bg-sea text-accent-sea",
  }[tone];
  return (
    <span aria-hidden className={`inline-flex size-9 shrink-0 items-center justify-center rounded-sm [&>svg]:size-5 ${bg}`}>
      {children}
    </span>
  );
}
