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
    id: row.id,
    title: row.title,
    contentHtml: row.content_html,
    contentText: row.content_text,
    mode: row.mode === "simple" ? "simple" : "rich",
    pinned: row.pinned === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listNotes(query?: string): Note[] {
  const db = getDb();
  const trimmed = query?.trim();
  const rows = trimmed
    ? db
        .prepare(
          `SELECT ${COLUMNS} FROM notes
           WHERE title LIKE ? OR content_text LIKE ?
           ORDER BY pinned DESC, updated_at DESC`,
        )
        .all(`%${trimmed}%`, `%${trimmed}%`)
    : db
        .prepare(
          `SELECT ${COLUMNS} FROM notes ORDER BY pinned DESC, updated_at DESC`,
        )
        .all();
  return (rows as unknown as NoteRow[]).map(toNote);
}

export function getNote(id: string): Note | null {
  const row = getDb()
    .prepare(`SELECT ${COLUMNS} FROM notes WHERE id = ?`)
    .get(id);
  return row ? toNote(row as unknown as NoteRow) : null;
}

export function createNote(): Note {
  const id = randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO notes (id, title, content_html, content_text, mode, pinned, created_at, updated_at)
       VALUES (?, '', '', '', 'rich', 0, ?, ?)`,
    )
    .run(id, now, now);
  return getNote(id)!;
}

export function updateNote(
  id: string,
  input: {
    title: string;
    contentHtml: string;
    contentText: string;
    mode: NoteMode;
  },
): Note | null {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `UPDATE notes
       SET title = ?, content_html = ?, content_text = ?, mode = ?, updated_at = ?
       WHERE id = ?`,
    )
    .run(
      input.title,
      input.contentHtml,
      input.contentText,
      input.mode,
      now,
      id,
    );
  if (Number(result.changes) === 0) return null;
  return getNote(id);
}

export function deleteNote(id: string): boolean {
  const result = getDb().prepare("DELETE FROM notes WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function setNotePinned(id: string, pinned: boolean): void {
  getDb()
    .prepare("UPDATE notes SET pinned = ? WHERE id = ?")
    .run(pinned ? 1 : 0, id);
}
