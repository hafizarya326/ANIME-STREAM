"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowUpDown, Search } from "lucide-react";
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
      <p className="empty-state">
        Daftar episode belum tersedia untuk anime ini di sumber {source}.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="search-box max-w-sm flex-1">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            type="text"
            aria-label="Filter nomor atau judul episode"
            placeholder="Filter episode"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDesc(!isDesc)}
            className="btn btn-sm btn-ghost"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
            <span>{isDesc ? "Terbaru dulu" : "Terlama dulu"}</span>
          </button>
          <span className="tag tabular-nums">{filteredEpisodes.length} episode</span>
        </div>
      </div>

      <div className="index-list">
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
              className="episode-row"
            >
              <span className="episode-row__num">{epNum}</span>
              <span className="min-w-0">
                <span className="line-clamp-1 text-sm text-ink">
                  {ep.title && ep.title !== String(epNum)
                    ? ep.title
                    : `Episode ${epNum}`}
                </span>
                {ep.releaseDate && (
                  <span className="mt-0.5 block text-xs text-muted">
                    {ep.releaseDate}
                  </span>
                )}
              </span>
              <span className="text-xs font-medium text-muted">
                {source === "lendrive" ? (isCurrent ? "Dibuka" : "Lihat") : isCurrent ? "Diputar" : "Tonton"}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
