import Link from "next/link";
import { SafeImage } from "./SafeImage";
import { Play, Star, Calendar, Clock } from "lucide-react";
import type { AnimeItem, Source } from "../lib/api";

interface AnimeCardProps {
  anime: AnimeItem;
  source?: Source;
  /** Optional schedule-only extras (only rendered when provided). */
  releaseTime?: string | null;
  airStatus?: "released" | "upcoming" | null;
  ribbon?: string;
}

export function AnimeCard({
  anime,
  source = "otakudesu",
  releaseTime,
  airStatus,
  ribbon,
}: AnimeCardProps) {
  const href = `/anime/${encodeURIComponent(anime.id)}?source=${source}`;

  const cleanScore =
    typeof anime.score === "string"
      ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
      : anime.score;

  return (
    <Link
      href={href}
      className="group relative block aspect-[2/3] w-full overflow-hidden border border-line bg-ink-2 transition-all duration-200 ease-snap hover:-translate-y-1.5 hover:-rotate-[0.6deg] hover:border-accent hover:shadow-sticker"
    >
      {/* Full-bleed Poster Artwork */}
      <SafeImage
        src={anime.poster}
        alt={anime.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-snap group-hover:scale-[1.07]"
      />

      {/* Optional Corner Ribbon */}
      {ribbon && <span className="ribbon">{ribbon}</span>}

      {/* Scrim & Hover Halftone Texture */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/75 via-35% to-transparent"
        aria-hidden="true"
      />
      <div
        className="halftone halftone-fade-b pointer-events-none absolute inset-x-0 bottom-0 h-3/5 opacity-0 transition-opacity duration-200 group-hover:opacity-55"
        aria-hidden="true"
      />

      {/* Top Left Badges */}
      <div className="absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
        {anime.episodes && (
          <span className="tag -rotate-2 bg-accent text-ink shadow-[2px_2px_0_0_#0B0B0D]">
            EP {anime.episodes}
          </span>
        )}
        {anime.type && (
          <span className="tag bg-paper text-ink shadow-[2px_2px_0_0_#0B0B0D]">
            {anime.type}
          </span>
        )}
      </div>

      {/* Top Right Score Badge */}
      {cleanScore && cleanScore !== "?" && (
        <div
          className={`absolute top-2.5 z-10 flex items-center gap-1 border border-paper/40 bg-ink/90 px-2 py-0.5 text-[10px] font-extrabold text-paper ${
            ribbon ? "left-2.5 top-10" : "right-2.5"
          }`}
        >
          <Star className="h-3 w-3 fill-accent text-accent" />
          <span>{cleanScore}</span>
        </div>
      )}

      {/* Center Hover Quick-Play Stamp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
      >
        <div className="grid h-12 w-12 place-items-center border-2 border-paper bg-accent text-ink shadow-[4px_4px_0_0_#0B0B0D] opacity-0 scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100">
          <Play className="h-5 w-5 fill-ink ml-0.5" />
        </div>
      </div>

      {/* Bottom Info Overlay */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-3.5">
        <span className="card-lead hidden mb-2 -rotate-1 bg-accent text-ink tag">
          Sorotan
        </span>

        {(anime.releaseDay || anime.latestReleaseDate || releaseTime || airStatus) && (
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
            {releaseTime && (
              <span className="inline-flex items-center gap-1 bg-ink/85 px-1.5 py-0.5 text-paper">
                <Clock className="h-3 w-3 text-accent" />
                {releaseTime}
              </span>
            )}
            {airStatus && (
              <span
                className={`px-1.5 py-0.5 font-extrabold ${
                  airStatus === "released"
                    ? "bg-paper text-ink"
                    : "bg-accent text-ink"
                }`}
              >
                {airStatus === "released" ? "Tayang" : "Akan Tayang"}
              </span>
            )}
            {anime.releaseDay && !releaseTime && (
              <span className="inline-flex items-center gap-1 bg-ink/85 px-1.5 py-0.5 text-paper">
                <Calendar className="h-3 w-3 text-accent" />
                {anime.releaseDay}
              </span>
            )}
            {anime.latestReleaseDate && !releaseTime && (
              <span className="bg-ink/85 px-1.5 py-0.5 text-muted">
                {anime.latestReleaseDate}
              </span>
            )}
          </div>
        )}

        <h3 className="card-title line-clamp-2 text-sm sm:text-[0.95rem] font-bold leading-snug text-paper transition-colors group-hover:text-accent">
          {anime.title}
        </h3>

        <div className="max-h-0 overflow-hidden opacity-0 transition-all duration-200 group-hover:mt-2 group-hover:max-h-8 group-hover:opacity-100 border-t border-paper/15 pt-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-widest text-muted">
          <span>{source}</span>
          <span className="text-accent">Detail →</span>
        </div>
      </div>
    </Link>
  );
}
