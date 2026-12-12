"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction, signupAction } from "@/lib/auth-actions";
import type { AuthState } from "@/lib/auth-actions";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition-shadow placeholder:text-muted/60 focus:ring-2 focus:ring-accent/25";

export function AuthForm({
  mode,
  googleEnabled,
  initialError,
}: {
  mode: "login" | "signup";
  googleEnabled: boolean;
  initialError?: string;
}) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    undefined,
  );
  const error = state?.error ?? initialError;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight">
        {mode === "login" ? "Accedi" : "Crea un account"}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {mode === "login"
          ? "Bentornato: le tue note ti aspettano."
          : "Inizia a raccogliere le tue note."}
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        {mode === "signup" ? (
          <div className="space-y-1.5">
            <label htmlFor="name" className="text-xs font-medium text-muted">
              Nome
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Il tuo nome"
              className={inputClass}
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-medium text-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="tu@esempio.com"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-xs font-medium text-muted">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            placeholder={mode === "signup" ? "Almeno 8 caratteri" : "••••••••"}
            className={inputClass}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {mode === "login" ? "Accedi" : "Registrati"}
        </button>
      </form>

      {googleEnabled ? (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-border" />
            oppure
            <span className="h-px flex-1 bg-border" />
          </div>
          <a
            href="/api/auth/google"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-medium transition-colors hover:bg-accent-soft/40"
          >
            <GoogleIcon />
            Continua con Google
          </a>
        </>
      ) : null}

      <p className="mt-6 text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            Non hai un account?{" "}
            <Link href="/signup" className="font-medium text-accent underline underline-offset-2">
              Registrati
            </Link>
          </>
        ) : (
          <>
            Hai già un account?{" "}
            <Link href="/login" className="font-medium text-accent underline underline-offset-2">
              Accedi
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

export function AuthFormSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="h-5 w-24 rounded bg-border" />
      <div className="mt-2 h-3 w-48 rounded bg-border" />
      <div className="mt-6 space-y-4">
        <div className="h-11 rounded-xl bg-border" />
        <div className="h-11 rounded-xl bg-border" />
        <div className="h-11 rounded-xl bg-border" />
      </div>
    </div>
  );
}
