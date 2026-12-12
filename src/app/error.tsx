"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <TriangleAlert className="size-6" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">
        Qualcosa è andato storto
      </h1>
      <p className="max-w-sm text-sm text-muted">
        Si è verificato un errore imprevisto. Riprova tra un momento.
      </p>
      <button
        onClick={reset}
        className="mt-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80"
      >
        Riprova
      </button>
    </div>
  );
}
