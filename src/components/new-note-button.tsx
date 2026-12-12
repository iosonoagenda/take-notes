import { Plus } from "lucide-react";
import { createNoteAction } from "@/lib/actions";

export function NewNoteButton() {
  return (
    <form action={createNoteAction}>
      <button
        type="submit"
        className="flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background shadow-sm transition-all hover:opacity-85 active:scale-[0.98]"
      >
        <Plus className="size-4" />
        Nuova nota
      </button>
    </form>
  );
}
