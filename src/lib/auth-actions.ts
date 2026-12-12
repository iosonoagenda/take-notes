"use server";

import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "./password";
import { createSession, destroySession } from "./session";
import { createUser, findUserByEmail } from "./users";

export type AuthState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signupAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email)) {
    return { error: "Inserisci un indirizzo email valido." };
  }
  if (password.length < 8) {
    return { error: "La password deve avere almeno 8 caratteri." };
  }
  if (await findUserByEmail(email)) {
    return { error: "Esiste già un account con questa email." };
  }

  let userId: string;
  try {
    const user = await createUser({
      email,
      name: name || email.split("@")[0],
      passwordHash: await hashPassword(password),
    });
    userId = user.id;
  } catch {
    return { error: "Non è stato possibile creare l'account. Riprova." };
  }

  await createSession(userId);
  redirect("/");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Compila email e password." };
  }

  const user = await findUserByEmail(email);
  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email o password non corretti." };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
