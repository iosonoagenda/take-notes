import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm, AuthFormSkeleton } from "@/components/auth-form";
import { getSessionUser } from "@/lib/session";

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <SignupContent />
    </Suspense>
  );
}

async function SignupContent() {
  const user = await getSessionUser();
  if (user) redirect("/");

  return (
    <AuthForm
      mode="signup"
      googleEnabled={Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
      )}
    />
  );
}
