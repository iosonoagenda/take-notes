"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function SearchInput() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [value, setValue] = useState(searchParams.get("q") ?? "");
  const lastSubmitted = useRef(searchParams.get("q") ?? "");

  useEffect(() => {
    if (value === lastSubmitted.current) return;
    const timer = setTimeout(() => {
      lastSubmitted.current = value;
      const query = value.trim();
      router.replace(query ? `/?q=${encodeURIComponent(query)}` : "/", {
        scroll: false,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [value, router]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Cerca tra titolo e contenuto…"
        aria-label="Cerca note"
        className="h-11 w-full rounded-full border border-border bg-surface pr-10 pl-11 text-sm shadow-sm outline-none transition-shadow placeholder:text-muted/70 focus:ring-2 focus:ring-accent/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Cancella ricerca"
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-accent-soft hover:text-accent"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function SearchInputSkeleton() {
  return (
    <div className="h-11 w-full animate-pulse rounded-full border border-border bg-surface" />
  );
}
