import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/session";
import { findOrCreateOAuthUser } from "@/lib/users";

const OAUTH_COOKIE = "google_oauth";

function getOrigin(request: Request): string {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const proto =
    request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

function sameState(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = getOrigin(request);
  const fail = (reason: string) =>
    NextResponse.redirect(new URL(`/login?error=${reason}`, origin));

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail("google_config");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const raw = cookieStore.get(OAUTH_COOKIE)?.value;
  cookieStore.delete(OAUTH_COOKIE);

  if (!code || !state || !raw) return fail("google");

  let stored: { state?: string; verifier?: string };
  try {
    stored = JSON.parse(raw);
  } catch {
    return fail("google");
  }
  if (!stored.state || !stored.verifier || !sameState(state, stored.state)) {
    return fail("google");
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
      code_verifier: stored.verifier,
    }),
  });
  if (!tokenResponse.ok) return fail("google");

  const tokens = (await tokenResponse.json()) as { access_token?: string };
  if (!tokens.access_token) return fail("google");

  const profileResponse = await fetch(
    "https://openidconnect.googleapis.com/v1/userinfo",
    { headers: { authorization: `Bearer ${tokens.access_token}` } },
  );
  if (!profileResponse.ok) return fail("google");

  const profile = (await profileResponse.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  if (!profile.email || !profile.email_verified) return fail("google_email");

  const user = await findOrCreateOAuthUser({
    email: profile.email,
    name: profile.name || profile.email.split("@")[0],
    image: profile.picture ?? null,
  });
  await createSession(user.id);

  return NextResponse.redirect(new URL("/", origin));
}
