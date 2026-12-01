"use client";

import { Button } from "./button";
import { EmptyState } from "./empty-state";

export function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div className="p-4">
      <EmptyState
        title="Data gagal dimuat"
        body="Periksa sambungan internet, lalu coba lagi."
        action={<Button onClick={retry}>Coba lagi</Button>}
      />
    </div>
  );
}
