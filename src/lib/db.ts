import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "notes.db");

// In sviluppo il modulo può essere valutato più volte (HMR): riusiamo la
// connessione tramite globalThis per non aprire handle multipli.
const globalForDb = globalThis as unknown as { notesDb?: DatabaseSync };

function openDatabase(): DatabaseSync {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL DEFAULT '',
      content_text TEXT NOT NULL DEFAULT '',
      mode TEXT NOT NULL DEFAULT 'rich',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS notes_updated_at_idx ON notes (updated_at DESC);
  `);
  return db;
}

export function getDb(): DatabaseSync {
  globalForDb.notesDb ??= openDatabase();
  return globalForDb.notesDb;
}
