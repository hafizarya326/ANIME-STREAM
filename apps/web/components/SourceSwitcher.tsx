"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SOURCES, pickSource, type Source } from "../lib/api";

interface SourceSwitcherProps {
  currentSource?: Source;
  compact?: boolean;
}

export function SourceSwitcher({ currentSource, compact = false }: SourceSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeSource = currentSource || pickSource(searchParams.get("source"));

  const handleSourceChange = (newSource: Source) => {
    if (newSource === activeSource) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("source", newSource);
    params.set("page", "1");

    router.push(`${pathname}?${params.toString()}`);
  };

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {SOURCES.map((source) => {
          const isActive = source.id === activeSource;
          return (
            <button
              key={source.id}
              type="button"
              onClick={() => handleSourceChange(source.id)}
              aria-pressed={isActive}
              className={`chip px-3 text-xs ${isActive ? "is-active" : ""}`}
            >
              {source.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="border-y border-line py-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-0.5">
          <p className="label">Sumber penyedia</p>
          <p className="text-sm text-muted">
            Daftar judul, jadwal, dan tautan tontonan mengikuti sumber yang dipilih.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SOURCES.map((source) => {
            const isActive = source.id === activeSource;
            return (
              <button
                key={source.id}
                type="button"
                onClick={() => handleSourceChange(source.id)}
                aria-pressed={isActive}
                className={`chip gap-2 ${isActive ? "is-active" : ""}`}
              >
                <span>{source.label}</span>
                <span className="text-xs opacity-75">{source.badge}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
