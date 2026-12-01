"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function KaderError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState retry={reset} />;
}
