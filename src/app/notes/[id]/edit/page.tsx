import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { NoteEditor } from "@/components/note-editor";
import { getNote } from "@/lib/notes";
import { requireUser } from "@/lib/session";

export default function NoteEditPage({
  params,
}: PageProps<"/notes/[id]/edit">) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <NoteEditContent params={params} />
    </Suspense>
  );
}

async function NoteEditContent({
  params,
}: {
  params: PageProps<"/notes/[id]/edit">["params"];
}) {
  await connection();

  const { id } = await params;
  const user = await requireUser();
  const note = await getNote(id, user.id);
  if (!note) notFound();

  return <NoteEditor key={note.id} note={note} />;
}

function EditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
      <div className="h-9 w-2/3 animate-pulse rounded-lg bg-border" />
      <div className="mt-3 h-3 w-40 animate-pulse rounded bg-border" />
      <div className="mt-8 h-[60vh] animate-pulse rounded-2xl border border-border bg-surface" />
    </div>
  );
}
