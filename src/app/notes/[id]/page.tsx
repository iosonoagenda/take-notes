import {
  ArrowLeft,
  AlignLeft,
  FileText,
  Pencil,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DeleteNoteButton } from "@/components/delete-note-button";
import { InteractiveNoteContent } from "@/components/interactive-note-content";
import { PinButton } from "@/components/pin-button";
import { formatNoteDate, noteTitle } from "@/lib/format";
import { getNote } from "@/lib/notes";
import { requireUser } from "@/lib/session";

export default function NoteDetailPage({ params }: PageProps<"/notes/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <NoteDetailContent params={params} />
    </Suspense>
  );
}

async function NoteDetailContent({
  params,
}: {
  params: PageProps<"/notes/[id]">["params"];
}) {
  await connection();

  const { id } = await params;
  const user = await requireUser();
  const note = await getNote(id, user.id);
  if (!note) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-1.5 px-4 py-3 sm:gap-2 sm:px-6">
          <Link
            href="/"
            aria-label="Torna alle note"
            title="Torna alle note"
            className="rounded-full p-2 text-muted transition-colors hover:bg-accent-soft hover:text-accent"
          >
            <ArrowLeft className="size-4" />
          </Link>

          <span className="mr-auto text-xs text-muted">
            {formatNoteDate(note.updatedAt)}
          </span>

          <PinButton id={note.id} pinned={note.pinned} />
          <DeleteNoteButton id={note.id} redirectAfterDelete />

          <Link
            href={`/notes/${note.id}/edit`}
            className="ml-1 flex h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-85"
          >
            <Pencil className="size-3.5" />
            Modifica
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <article>
          <h1 className="text-3xl font-bold tracking-tight break-words sm:text-4xl">
            {noteTitle(note.title)}
          </h1>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted">
            {note.mode === "rich" ? (
              <span className="flex items-center gap-1.5">
                <FileText className="size-3.5" />
                Editor formattato
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <AlignLeft className="size-3.5" />
                Testo semplice
              </span>
            )}
            <span aria-hidden>·</span>
            <span>Modificata il {formatNoteDate(note.updatedAt)}</span>
          </div>

          <div className="mt-8 border-t border-border pt-8">
            {note.contentText.trim() === "" ? (
              <p className="text-sm text-muted italic">
                Questa nota è ancora vuota.{" "}
                <Link
                  href={`/notes/${note.id}/edit`}
                  className="text-accent not-italic underline underline-offset-2"
                >
                  Aggiungi del contenuto
                </Link>
                .
              </p>
            ) : note.mode === "rich" ? (
              <InteractiveNoteContent
                noteId={note.id}
                html={note.contentHtml}
              />
            ) : (
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                {note.contentText}
              </p>
            )}
          </div>
        </article>
      </main>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-border" />
      <div className="mt-4 h-3 w-48 animate-pulse rounded bg-border" />
      <div className="mt-10 space-y-3 border-t border-border pt-8">
        <div className="h-4 w-full animate-pulse rounded bg-border" />
        <div className="h-4 w-11/12 animate-pulse rounded bg-border" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-border" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-border" />
      </div>
    </div>
  );
}
