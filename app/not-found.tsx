import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-phone p-4">
      <EmptyState
        title="Halaman tidak ditemukan"
        body="Data tidak ada, atau Anda tidak punya akses."
        action={<ButtonLink href="/">Ke beranda</ButtonLink>}
      />
    </main>
  );
}
