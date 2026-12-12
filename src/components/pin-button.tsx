import { Pin } from "lucide-react";
import { togglePinAction } from "@/lib/actions";

export function PinButton({
  id,
  pinned,
  className = "",
}: {
  id: string;
  pinned: boolean;
  className?: string;
}) {
  return (
    <form action={togglePinAction.bind(null, id, !pinned)}>
      <button
        type="submit"
        aria-label={pinned ? "Rimuovi dai fissati" : "Fissa nota"}
        title={pinned ? "Rimuovi dai fissati" : "Fissa nota"}
        className={`rounded-full p-1.5 transition-colors hover:bg-accent-soft hover:text-accent ${
          pinned ? "text-accent" : "text-muted"
        } ${className}`}
      >
        <Pin className={`size-4 ${pinned ? "fill-current" : ""}`} />
      </button>
    </form>
  );
}
