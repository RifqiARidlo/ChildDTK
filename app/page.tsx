import { ArrowRight, BookOpen, ChartLine, NotebookPen, ShieldCheck, Sprout, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { IsiPiringku } from "@/components/ibu/isi-piringku";
import { FeatureTabs } from "@/components/landing/feature-tabs";
import { RecoveryRedirect } from "@/components/landing/recovery-redirect";
import { SiteNav } from "@/components/landing/site-nav";
import { PiriCard } from "@/components/piri/piri-card";
import { SITE_LINKS } from "@/components/landing/site-links";
import { BrandMark } from "@/components/ui/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { APP_NAME } from "@/config/app";
import { getProfile, homeFor } from "@/lib/auth/require-role";
import { foodItems, lessons, recipes, sourceDocs } from "@/lib/content";
import { plateExamples } from "@/lib/isi-piringku";

export const metadata = { title: { absolute: `${APP_NAME} · Gizi ibu dan anak` } };

/** Warna nomor langkah bergantian (hiasan). */
const STEP_TONES = [
  "bg-action-primary text-text-on-primary",
  "bg-accent-sea text-text-on-primary",
  "bg-accent-plum text-text-on-primary",
  "bg-accent-olive text-text-on-primary",
];

const STEPS = [
  { Icon: Sprout, title: "Daftar sebagai ibu", body: "Isi data anak atau HPHT. Gratis, cukup dengan email." },
  { Icon: BookOpen, title: "Belajar dan masak", body: "Materi 3 menit, kuis, dan resep MP-ASI dari bahan lokal." },
  { Icon: NotebookPen, title: "Catat makan si kecil", body: "Lihat skor keragaman pangan dan saran makan berikutnya." },
  { Icon: ChartLine, title: "Timbang di Posyandu", body: "Kader mengukur; hasil dan grafiknya muncul di aplikasi ibu." },
];

/** Beranda publik: perkenalan aplikasi + tombol masuk/daftar. Tanpa data pribadi. */
export default async function LandingPage() {
  const profile = await getProfile();
  const appHref = profile ? homeFor(profile.role) : null;
  const facts = [
    { value: recipes().length, label: "resep MP-ASI pangan lokal" },
    { value: foodItems().length, label: "bahan pangan di Catat makan" },
    { value: lessons().length, label: "materi gizi 3 menit" },
    { value: sourceDocs().length, label: "pedoman resmi sebagai sumber" },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <RecoveryRedirect />
      <SiteNav appHref={appHref} />
      <main className="flex flex-col">
        <section className="relative overflow-hidden bg-hero text-text-on-primary">
          <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-text-on-hero opacity-10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-border-brand opacity-40" />
          <div className="relative mx-auto grid max-w-page items-center gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-8 lg:py-20">
            <div className="flex flex-col items-start gap-5">
              <p className="rounded-full bg-text-on-hero/15 px-3 py-1 type-label text-text-on-hero">
                Klaster Stunting &amp; Gizi Anak · Teknologi Kedokteran ITS
              </p>
              <h1 className="type-display lg:type-hero">Gizi seimbang untuk si kecil, dari dapur sampai Posyandu</h1>
              <p className="max-w-xl type-body text-text-on-hero">
                {APP_NAME} membantu ibu belajar gizi, memasak MP-ASI dari bahan lokal, dan mencatat makan anak. Kader dan
                bidan memantau pertumbuhan dengan standar WHO dan Permenkes 2/2020.
              </p>
              <div className="flex flex-wrap gap-3">
                {appHref ? (
                  <ButtonLink href={appHref} variant="secondary" className="border-transparent">
                    Buka aplikasi <ArrowRight aria-hidden className="size-5" />
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/daftar" variant="secondary" className="border-transparent">
                      Daftar gratis <ArrowRight aria-hidden className="size-5" />
                    </ButtonLink>
                    <ButtonLink href="/masuk" variant="ghost" className="text-text-on-primary hover:bg-text-on-hero/15">
                      Sudah punya akun? Masuk
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
            <HeroPreview />
          </div>
        </section>

        <section aria-label="Isi aplikasi" className="border-b border-border-default bg-bg-warm">
          <dl className="mx-auto grid max-w-page grid-cols-2 gap-6 px-4 py-8 lg:grid-cols-4 lg:px-8">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-1">
                <dt className="type-small text-text-secondary">{f.label}</dt>
                <dd className="type-display text-text-brand">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="fitur" className="mx-auto flex w-full max-w-page scroll-mt-20 flex-col gap-6 px-4 py-14 lg:px-8">
          <div className="flex flex-col gap-2">
            <h2 className="type-heading-lg">Satu aplikasi, dua peran</h2>
            <p className="max-w-2xl type-body text-text-secondary">
              Ibu memakai di HP untuk belajar dan mencatat; kader dan bidan memakai di tablet atau laptop untuk mengukur dan
              memantau.
            </p>
          </div>
          <FeatureTabs />
        </section>

        <section id="isi-piringku" className="scroll-mt-20 bg-bg-subtle">
          <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-14 lg:px-8">
            <div className="flex flex-col gap-2">
              <h2 className="type-heading-lg">Coba: Isi Piringku</h2>
              <p className="max-w-2xl type-body text-text-secondary">
                Ketuk bagian piring untuk melihat porsi dan contoh makanannya. Panduan sekali makan dari Kemenkes.
              </p>
            </div>
            <div className="rounded-lg bg-bg-surface p-4 shadow-card lg:p-8">
              <IsiPiringku bare title="" examples={plateExamples()} />
            </div>
            <PiriCard />
          </div>
        </section>

        <section id="cara-kerja" className="mx-auto flex w-full max-w-page scroll-mt-20 flex-col gap-6 px-4 py-14 lg:px-8">
          <h2 className="type-heading-lg">Cara kerja</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ Icon, title, body }, i) => (
              <li key={title} className="relative flex flex-col gap-2 rounded-lg border border-border-default bg-bg-surface p-5 shadow-card">
                <span className="flex items-center gap-3">
                  <span className={`inline-flex size-9 items-center justify-center rounded-full type-label ${STEP_TONES[i % STEP_TONES.length]}`}>
                    {i + 1}
                  </span>
                  <Icon aria-hidden className="size-6 text-text-brand" />
                </span>
                <h3 className="type-title">{title}</h3>
                <p className="type-small text-text-secondary">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto w-full max-w-page px-4 pb-14 lg:px-8">
          <div className="flex flex-col items-start gap-4 rounded-lg bg-bg-warm p-6 lg:flex-row lg:items-center lg:justify-between lg:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck aria-hidden className="mt-1 size-6 shrink-0 text-text-brand" />
              <div className="flex flex-col gap-1">
                <h2 className="type-title">Berdasarkan pedoman resmi</h2>
                <p className="type-small text-text-secondary">
                  Standar pertumbuhan WHO 2006, Permenkes No. 2/2020, Pedoman Gizi Seimbang, buku resep MP-ASI Kemenkes, dan
                  TKPI. Ambang yang belum tervalidasi diberi label &quot;ambang sementara&quot;.
                </p>
              </div>
            </div>
            <ButtonLink variant="secondary" href="/sumber">
              Lihat semua sumber
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-default bg-bg-surface">
        <div className="mx-auto flex max-w-page flex-col gap-4 px-4 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="type-body-strong">{APP_NAME}</span>
          </div>
          <p className="max-w-xl type-caption text-text-secondary">
            Edukasi umum, bukan diagnosis. Konsultasikan ke tenaga kesehatan. Semua data contoh di demo ini fiktif.
          </p>
          <nav aria-label="Tautan bawah" className="flex flex-wrap gap-4">
            {SITE_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center type-small text-action-primary">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** Pratinjau aplikasi (dekoratif, angka contoh fiktif). */
function HeroPreview() {
  return (
    <div aria-hidden className="relative mx-auto hidden w-full max-w-sm sm:block">
      <div className="flex flex-col gap-3 rounded-lg bg-bg-surface p-4 text-text-primary shadow-xl animate-rise-in">
        <p className="type-caption text-text-secondary">Contoh tampilan · data fiktif</p>
        <div className="flex flex-col gap-2 rounded-md bg-bg-subtle p-3">
          <p className="type-label text-text-brand">KERAGAMAN PANGAN HARI INI</p>
          <p className="flex items-baseline gap-2">
            <span className="type-display text-text-brand">5/8</span>
            <span className="type-small text-text-secondary">target tercapai</span>
          </p>
          <div className="grid grid-cols-8 gap-1">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className={`h-1.5 rounded-full ${i < 5 ? "bg-action-primary" : "bg-border-default"}`} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-md border border-border-default p-3">
          <div>
            <p className="type-label">Panjang badan sesuai umur</p>
            <p className="type-caption text-text-secondary">Hasil ukur kader</p>
          </div>
          <span className="rounded-full bg-status-normal-bg px-3 py-1 type-label text-status-normal-fg">Normal · −0,82 SD</span>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-border-default p-3">
          <span className="inline-flex size-12 items-center justify-center rounded-md bg-bg-plum text-accent-plum">
            <UtensilsCrossed className="size-6" />
          </span>
          <div>
            <p className="type-label">Nasi tim ikan telur puyuh wortel</p>
            <p className="type-caption text-text-secondary">9–11 bln · lauk hewani</p>
          </div>
        </div>
      </div>
    </div>
  );
}
