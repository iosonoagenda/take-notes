import { NotebookPen } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <NotebookPen className="size-6" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">Take Notes</h1>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
