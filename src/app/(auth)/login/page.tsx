import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm, AuthFormSkeleton } from "@/components/auth-form";
import { getSessionUser } from "@/lib/session";

const ERROR_MESSAGES: Record<string, string> = {
  google: "Accesso con Google non riuscito. Riprova.",
  google_email: "Il tuo account Google non ha un'email verificata.",
  google_config: "L'accesso con Google non è configurato su questo server.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const user = await getSessionUser();
  if (user) redirect("/");

  const { error } = await searchParams;
  const message =
    typeof error === "string" ? ERROR_MESSAGES[error] : undefined;

  return (
    <AuthForm
      mode="login"
      googleEnabled={Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
      )}
      initialError={message}
    />
  );
}
