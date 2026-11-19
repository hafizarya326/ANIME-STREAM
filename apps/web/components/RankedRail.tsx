"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { SafeImage } from "./SafeImage";
import type { AnimeItem, Source } from "../lib/api";

interface RankedRailProps {
  items: AnimeItem[];
  source: Source;
}

export function RankedRail({ items, source }: RankedRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const topItems = items.slice(0, 10);

  if (topItems.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: "smooth" });
  };

  return (
    <div className="relative group/rail">
      {/* Desktop Scroll Navigation */}
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        aria-label="Geser ke kiri"
        className="hidden lg:grid place-items-center absolute left-0 top-1/2 -translate-y-1/2 z-20 h-11 w-11 border border-line bg-ink/90 text-paper opacity-0 transition-all hover:border-accent hover:text-accent group-hover/rail:opacity-100 focus-visible:opacity-100"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        aria-label="Geser ke kanan"
        className="hidden lg:grid place-items-center absolute right-0 top-1/2 -translate-y-1/2 z-20 h-11 w-11 border border-line bg-ink/90 text-paper opacity-0 transition-all hover:border-accent hover:text-accent group-hover/rail:opacity-100 focus-visible:opacity-100"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div
        ref={railRef}
        className="rail"
      >
        {topItems.map((anime, idx) => {
          const rank = idx + 1;
          const numLabel = rank < 10 ? `0${rank}` : `${rank}`;
          const isTop3 = rank <= 3;
          const href = `/anime/${encodeURIComponent(anime.id)}?source=${source}`;
          const cleanScore =
            typeof anime.score === "string"
              ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
              : anime.score;

          return (
            <Link
              key={`rail-${source}-${anime.id}-${idx}`}
              href={href}
              className="group relative block pl-5 sm:pl-6 pt-1"
            >
              {/* Overlapping Outlined Big Rank Number */}
              <span
                aria-hidden="true"
                className="outline-num pointer-events-none absolute -left-0.5 bottom-7 z-20 select-none text-[4.5rem] sm:text-[5.25rem] transition-transform duration-200 group-hover:-translate-y-1"
                style={
                  isTop3
                    ? { WebkitTextStroke: "2px #FF3B4A" }
                    : undefined
                }
              >
                {numLabel}
              </span>

              {/* Poster Card */}
              <div className="relative aspect-[2/3] w-full overflow-hidden border border-line bg-ink-2 transition-all duration-200 ease-snap group-hover:-translate-y-1.5 group-hover:border-accent group-hover:shadow-sticker">
                <SafeImage
                  src={anime.poster}
                  alt={anime.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.07]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/60 via-35% to-transparent"
                  aria-hidden="true"
                />

                {/* Top Badges */}
                <div className="absolute left-2 top-2 right-2 flex items-center justify-between gap-1">
                  {anime.episodes ? (
                    <span className="tag bg-accent text-ink">
                      EP {anime.episodes}
                    </span>
                  ) : (
                    <span />
                  )}

                  {cleanScore && cleanScore !== "?" && (
                    <span className="inline-flex items-center gap-1 border border-paper/40 bg-ink/90 px-1.5 py-0.5 text-[10px] font-extrabold text-paper">
                      <Star className="h-3 w-3 fill-accent text-accent" />
                      <span>{cleanScore}</span>
                    </span>
                  )}
                </div>

                {/* Title */}
                <div className="absolute inset-x-0 bottom-0 p-3 pl-5">
                  <h3 className="line-clamp-2 text-xs sm:text-sm font-bold leading-snug text-paper transition-colors group-hover:text-accent">
                    {anime.title}
                  </h3>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
