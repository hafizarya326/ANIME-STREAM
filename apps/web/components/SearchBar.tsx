"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Search, X, Loader2 } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onEscape?: () => void;
}

export function SearchBar({
  placeholder = "Cari judul anime (misal: Naruto, Jujutsu, Solo)...",
  className = "",
  autoFocus = false,
  onEscape,
}: SearchBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState("");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    setValue(searchParams.get("q") ?? "");
  }, [searchParams]);

  // Keyboard shortcut: press "/" to focus visible search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }
      const input = inputRef.current;
      if (input && input.offsetParent !== null) {
        e.preventDefault();
        input.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("scope");

    if (trimmed) {
      params.set("q", trimmed);
      params.set("page", "1");
    } else {
      params.delete("q");
      params.delete("page");
    }

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `/?${qs}` : "/");
    });
  };

  const handleClear = () => {
    setValue("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("page");
    params.delete("scope");
    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `/?${qs}` : "/");
    });
  };

  return (
    <form
      role="search"
      aria-label="Pencarian anime"
      aria-busy={isPending}
      onSubmit={handleSubmit}
      className={`group relative flex h-11 lg:h-10 w-full items-stretch border border-line bg-ink-2 transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none hover:border-muted/75 focus-within:border-accent focus-within:shadow-[0_0_0_1px_#FF3B4A,4px_4px_0_0_rgba(255,59,74,0.45)] ${className}`}
    >
      <label htmlFor={inputId} className="sr-only">
        Cari judul anime
      </label>

      <div
        className="pointer-events-none flex h-full shrink-0 items-center pl-3.5 pr-1 text-muted transition-colors duration-150 group-focus-within:text-accent"
        aria-hidden="true"
      >
        <Search className="block h-4 w-4" />
      </div>

      <input
        id={inputId}
        ref={inputRef}
        type="text"
        autoFocus={autoFocus}
        className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm font-medium text-paper placeholder:text-muted/85 truncate outline-none focus:outline-none focus-visible:outline-none"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.blur();
            onEscape?.();
          }
        }}
      />

      {!value && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none mr-2 hidden select-none self-center border border-line bg-ink px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-muted sm:inline-flex group-focus-within:hidden"
        >
          /
        </kbd>
      )}

      {value && (
        <button
          type="button"
          onClick={() => {
            handleClear();
            inputRef.current?.focus();
          }}
          aria-label="Hapus pencarian"
          className="flex h-full w-11 lg:w-9 shrink-0 items-center justify-center text-muted transition-colors duration-150 hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <button
        type="submit"
        disabled={isPending}
        aria-label="Jalankan pencarian"
        className="inline-flex h-full shrink-0 items-center justify-center gap-1.5 border-l border-line bg-accent px-4 sm:px-5 font-display text-sm uppercase tracking-wider text-ink transition-colors duration-150 group-focus-within:border-accent hover:bg-accent-hover active:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-paper disabled:opacity-70"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <span>Cari</span>
        )}
      </button>

      {isPending && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-paper/80 animate-pulse"
        />
      )}
    </form>
  );
}
