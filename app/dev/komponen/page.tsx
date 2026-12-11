import { notFound } from "next/navigation";
import { AlertCard } from "@/components/ui/alert-card";
import { BottomNav } from "@/components/ui/bottom-nav";
import { Button } from "@/components/ui/button";
import { Card, Notice } from "@/components/ui/card";
import { Chip, ChipButton, type ChipState } from "@/components/ui/chip";
import { EmptyState, LoadingState } from "@/components/ui/empty-state";
import { InputNumber, SelectField, TextField } from "@/components/ui/field";
import { ProgressBar, SegmentBar, StepDots } from "@/components/ui/progress-bar";
import { SidebarNav } from "@/components/ui/sidebar-nav";
import { ProvisionalBadge, StatusBadge } from "@/components/ui/status-badge";

const CHIPS: ChipState[] = ["default", "selected", "done"];
const RULES = ["Z_NEAR_MINUS2", "CLS_RISIKO"] as const;

export default function ComponentsPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-8">
      <h1 className="type-heading-lg">Komponen GSM v2</h1>
      <div className="flex flex-wrap gap-4">
        {(["primary", "secondary", "ghost"] as const).map((v) => (
          <div key={v} className="flex gap-4">
            <Button variant={v}>Lanjut belajar</Button>
            <Button variant={v} disabled>
              Lanjut belajar
            </Button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {CHIPS.map((s) => (
          <ChipButton key={s} state={s}>
            Telur
          </ChipButton>
        ))}
        {CHIPS.map((s) => (
          <Chip key={s} state={s}>
            Telur
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        {(["normal", "waspada", "risiko", "bahaya", "info"] as const).map((s) => (
          <StatusBadge key={s} status={s}>
            Normal
          </StatusBadge>
        ))}
        <ProvisionalBadge />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <InputNumber name="a" label="Panjang badan" unit="cm" defaultValue="72,4" helper="Posisi berbaring · ukur 2× bila ragu" />
        <InputNumber name="b" label="Panjang badan" unit="cm" defaultValue="72,4" error="Di luar rentang wajar. Ukur ulang." />
        <TextField name="c" label="Nama anak" placeholder="Nama" />
        <SelectField name="d" label="Posyandu">
          <option>Posyandu Melati (contoh)</option>
        </SelectField>
      </div>
      <div className="flex max-w-md flex-col gap-6">
        {RULES.map((l) => (
          <AlertCard
            key={l}
            ruleCode={l}
            title="Peringatan · BB tidak naik"
            reason="BB tidak naik 2 kunjungan berturut-turut (8,1 → 8,1 → 8,0 kg)."
            action="Saran: konseling pemberian makan, ukur ulang bulan depan."
            provisional={l === "Z_NEAR_MINUS2"}
          />
        ))}
        <ProgressBar value={0.54} label="Contoh" />
        <StepDots total={4} current={2} />
        <SegmentBar total={8} filled={4} />
        <Card>Kartu</Card>
        <Notice tone="info">Info</Notice>
        <Notice tone="error">Galat</Notice>
        <EmptyState title="Belum ada data" body="Tambahkan data lebih dulu." />
        <LoadingState />
        <BottomNav />
        <SidebarNav canSeeAnc={false} isAdmin={false} canManage={false} pendingRequests={0} />
      </div>
    </main>
  );
}
