"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deleteNoteAction } from "@/lib/actions";

export function DeleteNoteButton({
  id,
  redirectAfterDelete = false,
  className = "",
}: {
  id: string;
  redirectAfterDelete?: boolean;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label="Elimina nota"
      title="Elimina nota"
      onClick={() => {
        if (!window.confirm("Eliminare questa nota? L'operazione non può essere annullata.")) {
          return;
        }
        startTransition(() => deleteNoteAction(id, redirectAfterDelete));
      }}
      className={`rounded-full p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-40 ${className}`}
    >
      <Trash2 className="size-4" />
    </button>
  );
}
