import fs from "node:fs";
import path from "node:path";

export type SqlValue = string | number | bigint | null;
export type DbRow = Record<string, unknown>;

/**
 * Interfaccia minima usata dall'app, implementata sia con SQLite locale
 * (node:sqlite) sia con libSQL/Turso in produzione.
 */
export interface Db {
  all(sql: string, params?: SqlValue[]): Promise<DbRow[]>;
  get(sql: string, params?: SqlValue[]): Promise<DbRow | null>;
  run(sql: string, params?: SqlValue[]): Promise<{ changes: number }>;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT '',
    image TEXT,
    password_hash TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id)`,
  `CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT NOT NULL DEFAULT '',
    content_html TEXT NOT NULL DEFAULT '',
    content_text TEXT NOT NULL DEFAULT '',
    mode TEXT NOT NULL DEFAULT 'rich',
    pinned INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS notes_updated_at_idx ON notes (updated_at DESC)`,
];

/** Migrazioni idempotenti per database creati con versioni precedenti. */
async function migrate(db: Db): Promise<void> {
  const columns = await db.all("PRAGMA table_info(notes)");
  const hasUserId = columns.some((column) => column.name === "user_id");
  if (!hasUserId) {
    await db.run("ALTER TABLE notes ADD COLUMN user_id TEXT");
  }
  await db.run(
    "CREATE INDEX IF NOT EXISTS notes_user_idx ON notes (user_id, pinned, updated_at)",
  );
}

// In sviluppo il modulo può essere valutato più volte (HMR): riusiamo la
// connessione tramite globalThis per non aprire handle multipli.
const globalForDb = globalThis as unknown as { notesDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  globalForDb.notesDb ??= createDb();
  return globalForDb.notesDb;
}

async function createDb(): Promise<Db> {
  const remoteUrl = process.env.TURSO_DATABASE_URL;
  if (remoteUrl) {
    const db = await createRemoteDb(remoteUrl);
    await migrate(db);
    return db;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Il filesystem di Vercel non è persistente: SQLite su disco non può funzionare. " +
        "Configura TURSO_DATABASE_URL e TURSO_AUTH_TOKEN nelle Environment Variables del progetto.",
    );
  }

  const db = await createLocalDb();
  await migrate(db);
  return db;
}

async function createLocalDb(): Promise<Db> {
  const { DatabaseSync } = await import("node:sqlite");

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, "notes.db"));

  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA busy_timeout = 5000");
  for (const statement of SCHEMA_STATEMENTS) db.exec(statement);

  return {
    async all(sql, params = []) {
      return db.prepare(sql).all(...params) as unknown as DbRow[];
    },
    async get(sql, params = []) {
      const row = db.prepare(sql).get(...params);
      return (row as DbRow | undefined) ?? null;
    },
    async run(sql, params = []) {
      const result = db.prepare(sql).run(...params);
      return { changes: Number(result.changes) };
    },
  };
}

async function createRemoteDb(url: string): Promise<Db> {
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!authToken) {
    throw new Error(
      "TURSO_AUTH_TOKEN mancante: aggiungila alle Environment Variables insieme a TURSO_DATABASE_URL.",
    );
  }

  const { createClient } = await import("@libsql/client/web");
  const client = createClient({
    // Il client HTTP vuole https://, mentre Turso mostra libsql://.
    url: url.replace(/^libsql:\/\//, "https://"),
    authToken,
  });

  await client.batch(SCHEMA_STATEMENTS, "write");

  return {
    async all(sql, params = []) {
      const result = await client.execute({ sql, args: params });
      return result.rows as unknown as DbRow[];
    },
    async get(sql, params = []) {
      const result = await client.execute({ sql, args: params });
      return (result.rows[0] as unknown as DbRow | undefined) ?? null;
    },
    async run(sql, params = []) {
      const result = await client.execute({ sql, args: params });
      return { changes: Number(result.rowsAffected) };
    },
  };
}
