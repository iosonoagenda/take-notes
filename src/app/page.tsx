import { NotebookPen, Plus } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { NewNoteButton } from "@/components/new-note-button";
import {
  NoteCard,
  NoteCardSkeleton,
} from "@/components/note-card";
import { SearchInput, SearchInputSkeleton } from "@/components/search-input";
import { UserMenu } from "@/components/user-menu";
import { createNoteAction } from "@/lib/actions";
import { listNotes } from "@/lib/notes";
import { requireUser } from "@/lib/session";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <NotebookPen className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-medium tracking-[0.18em] text-muted uppercase">
                Raccolta personale
              </p>
              <h1 className="text-2xl font-semibold tracking-tight">
                Le tue note
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
            <NewNoteButton />
          </div>
        </div>

        <Suspense fallback={<SearchInputSkeleton />}>
          <SearchInput />
        </Suspense>
      </header>

      <Suspense fallback={<NotesSkeleton />}>
        <NotesSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function NotesSection({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  // Forza il rendering a runtime: i dati vivono nel DB locale e cambiano
  // continuamente, non vanno mai prerenderizzati.
  await connection();

  const user = await requireUser();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const notes = await listNotes(user.id, query);

  return (
    <section className="mt-8 flex flex-1 flex-col gap-4">
      <p className="text-sm text-muted">
        {notes.length} {notes.length === 1 ? "nota" : "note"}
        {query ? (
          <>
            {" "}
            per{" "}
            <span className="font-medium text-foreground">“{query}”</span>
          </>
        ) : null}
      </p>

      {notes.length === 0 ? (
        <EmptyState query={query} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border px-6 py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <NotebookPen className="size-5" />
      </span>
      <h2 className="text-lg font-semibold tracking-tight">
        {query ? "Nessuna nota trovata" : "Ancora nessuna nota"}
      </h2>
      <p className="max-w-sm text-sm text-muted">
        {query
          ? "Prova con parole diverse o cancella la ricerca."
          : "Crea la tua prima nota: puoi scrivere in testo semplice o con l'editor formattato."}
      </p>
      {!query ? (
        <form action={createNoteAction} className="mt-2">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85"
          >
            <Plus className="size-4" />
            Crea una nota
          </button>
        </form>
      ) : null}
    </div>
  );
}

function NotesSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <NoteCardSkeleton />
      <NoteCardSkeleton />
      <NoteCardSkeleton />
    </div>
  );
}
