import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { getSessionUser } from "@/lib/session";

export async function UserMenu() {
  const user = await getSessionUser();
  if (!user) return null;

  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden max-w-40 truncate text-xs text-muted sm:inline">
        {user.name || user.email}
      </span>
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Esci"
          title="Esci"
          className="rounded-full p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}
