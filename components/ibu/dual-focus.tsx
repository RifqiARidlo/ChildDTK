import { Baby, HeartPulse } from "lucide-react";
import Link from "next/link";
import { setFocus } from "@/app/(ibu)/ibu/actions";
import { Card } from "@/components/ui/card";
import { formatDate, today } from "@/lib/date";
import type { motherSituation } from "@/lib/db/queries/ibu";
import { ageMonths, daysBetween, gestationalAge } from "@/lib/domain/age";

type Situation = Awaited<ReturnType<typeof motherSituation>>;

/**
 * Sorotan untuk ibu yang hamil sambil mengasuh balita (D-035): dua ubin (si kecil · kehamilan), ketuk untuk
 * memindah fokus beranda dan Belajar. Tidak tampil bila ibu hanya punya salah satunya.
 */
export function DualFocus({ situation, focus }: { situation: Situation; focus: "balita" | "hamil" }) {
  const date = today();
  const gestation = situation.pregnancy && gestationalAge(situation.pregnancy.lmpDate, date);
  const youngest = situation.children[0];
  if (!gestation || !youngest) return null;
  const kids = situation.children.map((c) => `${c.name.split(" ")[0]} ${ageMonths(daysBetween(c.birthDate, date))} bln`);

  const tiles = [
    {
      key: "balita" as const,
      Icon: Baby,
      label: situation.children.length > 1 ? `${situation.children.length} anak` : "Si kecil",
      value: kids.join(" · "),
      hint: "Materi balita, keragaman makan, pantau tumbuh",
      tone: "bg-bg-sea text-accent-sea",
      ring: "border-accent-sea",
    },
    {
      key: "hamil" as const,
      Icon: HeartPulse,
      label: "Kehamilan",
      value: `Minggu ke-${gestation.weeks} · trimester ${gestation.trimester}`,
      hint: `Perkiraan lahir ${formatDate(gestation.dueDate)}`,
      tone: "bg-bg-plum text-accent-plum",
      ring: "border-accent-plum",
    },
  ];

  return (
    <Card guide="beranda-ganda" className="@container flex flex-col gap-3 p-4 lg:col-span-2 lg:p-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="type-title">Ibu sedang hamil sambil mengasuh si kecil</h2>
        <p className="type-small text-text-secondary">
          Keduanya tetap tercatat. Ketuk untuk memilih yang ditampilkan di Beranda dan Belajar.
        </p>
      </div>
      <div className="grid gap-2 @xl:grid-cols-2" role="group" aria-label="Fokus tampilan">
        {tiles.map((t) => {
          const active = focus === t.key;
          return (
            <form key={t.key} action={setFocus}>
              <input type="hidden" name="fokus" value={t.key} />
              <button
                type="submit"
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-md border-2 p-3 text-left transition-colors ${active ? `${t.ring} bg-bg-surface shadow-card` : "border-transparent bg-bg-page hover:border-border-default"}`}
              >
                <span className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full ${t.tone}`}>
                  <t.Icon aria-hidden className="size-6" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 type-label text-text-secondary">
                    {t.label}
                    {active && <span className="rounded-full bg-bg-subtle px-2 whitespace-nowrap text-text-brand">Sedang dilihat</span>}
                  </span>
                  <span className="type-body-strong">{t.value}</span>
                  <span className="type-caption text-text-secondary">{t.hint}</span>
                </span>
              </button>
            </form>
          );
        })}
      </div>
      <p className="flex flex-wrap items-center gap-x-4 type-small">
        <span className="text-text-secondary">Materi yang cocok untuk Ibu:</span>
        <Link href="/ibu/belajar/gizi-ibu-hamil" className="inline-flex min-h-11 items-center type-body-strong text-accent-plum">
          Gizi ibu hamil →
        </Link>
        <Link href="/ibu/belajar/mpasi-per-usia" className="inline-flex min-h-11 items-center type-body-strong text-accent-sea">
          MP-ASI per usia →
        </Link>
      </p>
    </Card>
  );
}
