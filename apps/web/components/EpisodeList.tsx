"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Play, ArrowUpDown, Search } from "lucide-react";
import type { AnimeEpisodeSummary, Source } from "../lib/api";

interface EpisodeListProps {
  episodes: AnimeEpisodeSummary[];
  animeTitle?: string;
  source?: Source;
  activeEpisodeId?: string;
}

export function EpisodeList({
  episodes,
  animeTitle,
  source = "otakudesu",
  activeEpisodeId,
}: EpisodeListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDesc, setIsDesc] = useState(true);

  const filteredEpisodes = useMemo(() => {
    let list = [...episodes];
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (ep) =>
          String(ep.episodeNumber ?? "").includes(q) ||
          (ep.title && ep.title.toLowerCase().includes(q))
      );
    }
    if (!isDesc) {
      list.reverse();
    }
    return list;
  }, [episodes, searchTerm, isDesc]);

  if (!episodes || episodes.length === 0) {
    return (
      <div className="panel border-dashed p-8 text-center text-sm text-muted">
        Daftar episode belum tersedia untuk anime ini di sumber {source}.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Filter nomor atau judul episode"
            placeholder="Filter nomor atau judul episode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="min-h-[40px] w-full border border-line bg-ink-2 py-2 pl-9 pr-3 text-xs font-medium text-paper placeholder-muted/60 outline-none transition-colors focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDesc(!isDesc)}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-line bg-ink-2 px-3.5 text-xs font-extrabold uppercase tracking-wider text-paper transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-accent" />
            <span>{isDesc ? "Terbaru Duluan" : "Terlama Duluan"}</span>
          </button>
          <span className="inline-flex min-h-[40px] items-center border border-accent bg-ink px-3 font-mono text-xs font-bold uppercase text-accent">
            {filteredEpisodes.length} EPS
          </span>
        </div>
      </div>

      {/* Scannable Episode Grid */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredEpisodes.map((ep) => {
          const epNum = ep.episodeNumber ?? ep.title ?? "1";
          const isCurrent = Boolean(activeEpisodeId && ep.episodeId === activeEpisodeId);
          const watchHref = `/watch/${encodeURIComponent(ep.episodeId)}?source=${source}&title=${encodeURIComponent(
            animeTitle ?? ""
          )}&episode=${encodeURIComponent(String(epNum))}`;

          return (
            <Link
              key={ep.episodeId}
              href={watchHref}
              aria-current={isCurrent ? "page" : undefined}
              className={`group flex items-center justify-between gap-2.5 border p-2.5 transition-all duration-150 ${
                isCurrent
                  ? "border-accent bg-accent/10 shadow-sticker"
                  : "border-line bg-ink-2 hover:-translate-y-0.5 hover:border-accent hover:bg-ink-3"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`grid h-11 w-11 shrink-0 place-items-center font-display text-2xl leading-none transition-colors ${
                    isCurrent
                      ? "bg-accent text-ink"
                      : "border border-line bg-ink text-paper group-hover:border-accent group-hover:bg-accent group-hover:text-ink"
                  }`}
                >
                  {epNum}
                </div>
                <div className="min-w-0">
                  <p
                    className={`line-clamp-1 text-xs font-bold transition-colors ${
                      isCurrent ? "text-accent" : "text-paper group-hover:text-accent"
                    }`}
                  >
                    {ep.title && ep.title !== String(epNum)
                      ? ep.title
                      : `Episode ${epNum}`}
                  </p>
                  {ep.releaseDate && (
                    <p className="mt-0.5 text-[11px] font-medium text-muted">
                      {ep.releaseDate}
                    </p>
                  )}
                </div>
              </div>

              <div
                className={`grid h-8 w-8 shrink-0 place-items-center transition-colors ${
                  isCurrent
                    ? "bg-accent text-ink"
                    : "border border-line bg-ink text-muted group-hover:border-accent group-hover:bg-accent group-hover:text-ink"
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
