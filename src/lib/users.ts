import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import type { User } from "./user-types";

export type UserWithPassword = User & { passwordHash: string | null };

type UserRow = {
  id: string;
  email: string;
  name: string;
  image: string | null;
  password_hash: string | null;
};

const COLUMNS = "id, email, name, image, password_hash";

function toUser(row: UserRow): UserWithPassword {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    image: row.image ? String(row.image) : null,
    passwordHash: row.password_hash ? String(row.password_hash) : null,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(
  email: string,
): Promise<UserWithPassword | null> {
  const db = await getDb();
  const row = await db.get(`SELECT ${COLUMNS} FROM users WHERE email = ?`, [
    normalizeEmail(email),
  ]);
  return row ? toUser(row as unknown as UserRow) : null;
}

export async function createUser(input: {
  email: string;
  name: string;
  image?: string | null;
  passwordHash?: string | null;
}): Promise<User> {
  const db = await getDb();
  const email = normalizeEmail(input.email);
  const id = randomUUID();
  const now = new Date().toISOString();

  const count = await db.get("SELECT COUNT(*) AS c FROM users");
  const isFirstUser = Number(count?.c ?? 0) === 0;

  await db.run(
    `INSERT INTO users (id, email, name, image, password_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      id,
      email,
      input.name,
      input.image ?? null,
      input.passwordHash ?? null,
      now,
    ],
  );

  // Le note create prima dell'introduzione degli account vanno al primo utente.
  if (isFirstUser) {
    await db.run("UPDATE notes SET user_id = ? WHERE user_id IS NULL", [id]);
  }

  return { id, email, name: input.name, image: input.image ?? null };
}

/** Trova l'utente per email oppure lo crea (login OAuth). */
export async function findOrCreateOAuthUser(input: {
  email: string;
  name: string;
  image?: string | null;
}): Promise<User> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    const name = existing.name || input.name;
    const image = existing.image ?? input.image ?? null;
    if (name !== existing.name || image !== existing.image) {
      const db = await getDb();
      await db.run("UPDATE users SET name = ?, image = ? WHERE id = ?", [
        name,
        image,
        existing.id,
      ]);
    }
    return { id: existing.id, email: existing.email, name, image };
  }
  return createUser(input);
}
