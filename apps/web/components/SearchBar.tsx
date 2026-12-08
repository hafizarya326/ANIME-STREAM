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
  placeholder = "Cari judul anime",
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
      className={`flex w-full items-center gap-2 ${className}`}
    >
      <div className="search-box min-w-0 flex-1">
        <label htmlFor={inputId} className="sr-only">
          Cari judul anime
        </label>
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          autoFocus={autoFocus}
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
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
        {value && (
          <button
            type="button"
            onClick={() => {
              handleClear();
              inputRef.current?.focus();
            }}
            aria-label="Hapus pencarian"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-control text-muted transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-label="Jalankan pencarian"
        className="btn btn-primary btn-sm shrink-0"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <span>Cari</span>
        )}
      </button>
    </form>
  );
}
