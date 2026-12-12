import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import type { Note, NoteMode } from "./note-types";

export type { Note, NoteMode } from "./note-types";

type NoteRow = {
  id: string;
  title: string;
  content_html: string;
  content_text: string;
  mode: string;
  pinned: number;
  created_at: string;
  updated_at: string;
};

const COLUMNS =
  "id, title, content_html, content_text, mode, pinned, created_at, updated_at";

function toNote(row: NoteRow): Note {
  return {
    id: String(row.id),
    title: String(row.title),
    contentHtml: String(row.content_html),
    contentText: String(row.content_text),
    mode: row.mode === "simple" ? "simple" : "rich",
    pinned: Number(row.pinned) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function listNotes(
  userId: string,
  query?: string,
): Promise<Note[]> {
  const db = await getDb();
  const trimmed = query?.trim();
  const rows = trimmed
    ? await db.all(
        `SELECT ${COLUMNS} FROM notes
         WHERE user_id = ? AND (title LIKE ? OR content_text LIKE ?)
         ORDER BY pinned DESC, updated_at DESC`,
        [userId, `%${trimmed}%`, `%${trimmed}%`],
      )
    : await db.all(
        `SELECT ${COLUMNS} FROM notes
         WHERE user_id = ?
         ORDER BY pinned DESC, updated_at DESC`,
        [userId],
      );
  return (rows as unknown as NoteRow[]).map(toNote);
}

export async function getNote(id: string, userId: string): Promise<Note | null> {
  const db = await getDb();
  const row = await db.get(
    `SELECT ${COLUMNS} FROM notes WHERE id = ? AND user_id = ?`,
    [id, userId],
  );
  return row ? toNote(row as unknown as NoteRow) : null;
}

export async function createNote(userId: string): Promise<Note> {
  const db = await getDb();
  const id = randomUUID();
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO notes (id, user_id, title, content_html, content_text, mode, pinned, created_at, updated_at)
     VALUES (?, ?, '', '', '', 'rich', 0, ?, ?)`,
    [id, userId, now, now],
  );
  return (await getNote(id, userId))!;
}

export async function updateNote(
  id: string,
  userId: string,
  input: {
    title: string;
    contentHtml: string;
    contentText: string;
    mode: NoteMode;
  },
): Promise<Note | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.run(
    `UPDATE notes
     SET title = ?, content_html = ?, content_text = ?, mode = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`,
    [
      input.title,
      input.contentHtml,
      input.contentText,
      input.mode,
      now,
      id,
      userId,
    ],
  );
  if (result.changes === 0) return null;
  return getNote(id, userId);
}

export async function deleteNote(
  id: string,
  userId: string,
): Promise<boolean> {
  const db = await getDb();
  const result = await db.run(
    "DELETE FROM notes WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return result.changes > 0;
}

export async function setNotePinned(
  id: string,
  userId: string,
  pinned: boolean,
): Promise<void> {
  const db = await getDb();
  await db.run(
    "UPDATE notes SET pinned = ? WHERE id = ? AND user_id = ?",
    [pinned ? 1 : 0, id, userId],
  );
}
