"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SOURCES, pickSource, type Source } from "../lib/api";
import { Radio } from "lucide-react";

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
    // Reset page to 1 when changing source
    params.set("page", "1");

    router.push(`${pathname}?${params.toString()}`);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center border border-line bg-ink p-0.5">
        {SOURCES.map((source) => {
          const isActive = source.id === activeSource;
          return (
            <button
              key={source.id}
              type="button"
              onClick={() => handleSourceChange(source.id)}
              aria-pressed={isActive}
              className={`px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                isActive
                  ? "bg-accent text-ink"
                  : "text-muted hover:text-paper"
              }`}
            >
              {source.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="border border-line bg-ink-2 px-4 py-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center border border-accent bg-accent text-ink">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="label-jp text-[11px] text-accent">配信元</span>
              <span className="kicker text-muted">Provider Mirror</span>
            </div>
            <h4 className="font-display text-lg uppercase tracking-poster text-paper leading-none mt-0.5">
              Sumber Streaming
            </h4>
          </div>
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
                className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-150 ${
                  isActive
                    ? "-translate-y-0.5 border-accent bg-accent text-ink shadow-sticker-paper"
                    : "border-line bg-ink text-muted hover:border-paper hover:text-paper"
                }`}
              >
                <span>{source.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                    isActive
                      ? "bg-ink text-accent"
                      : "bg-ink-3 text-muted"
                  }`}
                >
                  {source.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
