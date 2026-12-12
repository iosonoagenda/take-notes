import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./db";
import type { User } from "./user-types";

const SESSION_COOKIE = "notes_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 giorni

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<void> {
  const db = await getDb();
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expires = new Date(now + SESSION_TTL_MS);

  await db.run(
    "INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    [
      hashToken(token),
      userId,
      expires.toISOString(),
      new Date(now).toISOString(),
    ],
  );

  // Cookie Secure solo quando la richiesta è davvero in HTTPS.
  const proto = (await headers()).get("x-forwarded-proto");
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    path: "/",
    expires,
  });
}

export async function getSessionUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await getDb();
  const row = await db.get(
    `SELECT u.id, u.email, u.name, u.image
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ?`,
    [hashToken(token), new Date().toISOString()],
  );
  if (!row) return null;

  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    image: row.image ? String(row.image) : null,
  };
}

/** Utente corrente oppure redirect al login. Da usare in pagine e azioni. */
export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.run("DELETE FROM sessions WHERE id = ?", [hashToken(token)]);
  }
  cookieStore.delete(SESSION_COOKIE);
}
