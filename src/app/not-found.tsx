import { NotebookPen } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <NotebookPen className="size-6" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">
        Nota non trovata
      </h1>
      <p className="max-w-sm text-sm text-muted">
        La nota che stai cercando non esiste oppure è stata eliminata.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80"
      >
        Torna alle note
      </Link>
    </div>
  );
}
