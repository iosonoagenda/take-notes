"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createNote,
  deleteNote,
  setNotePinned,
  updateNote,
} from "./notes";
import { htmlToText, sanitizeNoteHtml } from "./sanitize";
import { textToHtml } from "./text";

const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 500_000;

export async function createNoteAction(): Promise<void> {
  const note = await createNote();
  revalidatePath("/");
  redirect(`/notes/${note.id}/edit`);
}

export async function saveNoteAction(input: {
  id: string;
  title: string;
  content: string;
  mode: string;
}): Promise<{ updatedAt: string }> {
  const id = String(input.id ?? "");
  const title = String(input.title ?? "").slice(0, MAX_TITLE_LENGTH);
  const raw = String(input.content ?? "").slice(0, MAX_CONTENT_LENGTH);
  const mode = input.mode === "simple" ? "simple" : "rich";

  const contentHtml = mode === "rich" ? sanitizeNoteHtml(raw) : textToHtml(raw);
  const contentText =
    mode === "rich" ? htmlToText(contentHtml) : raw.trim();

  const note = await updateNote(id, { title, contentHtml, contentText, mode });
  if (!note) throw new Error("Nota non trovata");

  revalidatePath("/");
  return { updatedAt: note.updatedAt };
}

export async function deleteNoteAction(
  id: string,
  redirectAfterDelete: boolean,
): Promise<void> {
  await deleteNote(id);
  revalidatePath("/");
  if (redirectAfterDelete) redirect("/");
}

export async function togglePinAction(
  id: string,
  pinned: boolean,
): Promise<void> {
  await setNotePinned(id, pinned);
  revalidatePath("/");
  revalidatePath(`/notes/${id}`);
}
