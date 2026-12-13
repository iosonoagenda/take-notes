"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createNote,
  deleteNote,
  getNote,
  setNotePinned,
  updateNote,
} from "./notes";
import { htmlToText, sanitizeNoteHtml } from "./sanitize";
import { requireUser } from "./session";
import { textToHtml } from "./text";

const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 500_000;

export async function createNoteAction(): Promise<void> {
  const user = await requireUser();
  const note = await createNote(user.id);
  revalidatePath("/");
  redirect(`/notes/${note.id}/edit`);
}

export async function saveNoteAction(input: {
  id: string;
  title: string;
  content: string;
  mode: string;
}): Promise<{ updatedAt: string }> {
  const user = await requireUser();

  const id = String(input.id ?? "");
  const title = String(input.title ?? "").slice(0, MAX_TITLE_LENGTH);
  const raw = String(input.content ?? "").slice(0, MAX_CONTENT_LENGTH);
  const mode = input.mode === "simple" ? "simple" : "rich";

  const contentHtml = mode === "rich" ? sanitizeNoteHtml(raw) : textToHtml(raw);
  const contentText =
    mode === "rich" ? htmlToText(contentHtml) : raw.trim();

  const note = await updateNote(id, user.id, {
    title,
    contentHtml,
    contentText,
    mode,
  });
  if (!note) throw new Error("Nota non trovata");

  revalidatePath("/");
  return { updatedAt: note.updatedAt };
}

/**
 * Aggiorna il contenuto HTML di una nota (es. checkbox spuntate dalla
 * pagina di dettaglio) mantenendo titolo e modalità.
 */
export async function updateNoteContentAction(
  id: string,
  html: string,
): Promise<void> {
  const user = await requireUser();
  const note = await getNote(id, user.id);
  if (!note) throw new Error("Nota non trovata");

  const contentHtml = sanitizeNoteHtml(
    String(html ?? "").slice(0, MAX_CONTENT_LENGTH),
  );
  const contentText = htmlToText(contentHtml);

  await updateNote(id, user.id, {
    title: note.title,
    contentHtml,
    contentText,
    mode: note.mode,
  });

  revalidatePath("/");
  revalidatePath(`/notes/${id}`);
}

export async function deleteNoteAction(
  id: string,
  redirectAfterDelete: boolean,
): Promise<void> {
  const user = await requireUser();
  await deleteNote(id, user.id);
  revalidatePath("/");
  if (redirectAfterDelete) redirect("/");
}

export async function togglePinAction(
  id: string,
  pinned: boolean,
): Promise<void> {
  const user = await requireUser();
  await setNotePinned(id, user.id, pinned);
  revalidatePath("/");
  revalidatePath(`/notes/${id}`);
}
