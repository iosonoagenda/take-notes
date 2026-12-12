import { AlignLeft, FileText } from "lucide-react";
import Link from "next/link";
import { DeleteNoteButton } from "@/components/delete-note-button";
import { PinButton } from "@/components/pin-button";
import { formatNoteDate, notePreview, noteTitle } from "@/lib/format";
import type { Note } from "@/lib/notes";

export function NoteCard({ note }: { note: Note }) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h2 className="line-clamp-2 text-base font-semibold tracking-tight">
          <Link
            href={`/notes/${note.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-accent/50"
          >
            {noteTitle(note.title)}
          </Link>
        </h2>
        <div className="relative z-10 -mt-1 -mr-1 shrink-0">
          <PinButton id={note.id} pinned={note.pinned} />
        </div>
      </div>

      <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted">
        {notePreview(note.contentText)}
      </p>

      <footer className="mt-auto flex items-center justify-between gap-2 pt-5 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          {note.mode === "rich" ? (
            <FileText className="size-3.5" aria-label="Editor formattato" />
          ) : (
            <AlignLeft className="size-3.5" aria-label="Testo semplice" />
          )}
          {formatNoteDate(note.updatedAt)}
        </span>
        <div className="relative z-10">
          <DeleteNoteButton id={note.id} />
        </div>
      </footer>
    </article>
  );
}

export function NoteCardSkeleton() {
  return (
    <div className="flex h-44 animate-pulse flex-col rounded-2xl border border-border bg-surface p-5">
      <div className="h-4 w-2/3 rounded bg-border" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-border" />
        <div className="h-3 w-11/12 rounded bg-border" />
        <div className="h-3 w-4/5 rounded bg-border" />
      </div>
      <div className="mt-auto flex justify-between pt-4">
        <div className="h-3 w-20 rounded bg-border" />
        <div className="h-3 w-10 rounded bg-border" />
      </div>
    </div>
  );
}
