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
    <div className="group/rail relative">
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        aria-label="Geser ke kiri"
        className="btn btn-sm btn-ghost absolute left-0 top-1/2 z-20 hidden -translate-y-1/2 opacity-0 transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 lg:inline-flex"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        aria-label="Geser ke kanan"
        className="btn btn-sm btn-ghost absolute right-0 top-1/2 z-20 hidden -translate-y-1/2 opacity-0 transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 lg:inline-flex"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <div ref={railRef} className="rank-rail">
        {topItems.map((anime, idx) => {
          const rank = idx + 1;
          const numLabel = rank < 10 ? `0${rank}` : `${rank}`;
          const href = `/anime/${encodeURIComponent(anime.id)}?source=${source}`;
          const cleanScore =
            typeof anime.score === "string"
              ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
              : anime.score;

          return (
            <Link
              key={`rail-${source}-${anime.id}-${idx}`}
              href={href}
              className="rank-rail__item group"
            >
              <span aria-hidden="true" className="rank-rail__num">
                {numLabel}
              </span>

              <div className="poster-card__frame">
                <SafeImage
                  src={anime.poster}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <div className="poster-card__scrim" aria-hidden="true" />

                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-1">
                  {anime.episodes ? (
                    <span className="tag tag--accent">EP {anime.episodes}</span>
                  ) : (
                    <span />
                  )}

                  {cleanScore && cleanScore !== "?" && (
                    <span className="tag">
                      <Star
                        className="h-3 w-3 fill-accent text-accent"
                        aria-hidden="true"
                      />
                      {cleanScore}
                    </span>
                  )}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-3">
                  <h3 className="line-clamp-2 text-sm font-medium leading-snug text-ink">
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
