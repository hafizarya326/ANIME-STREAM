import React from "react";
import { ExternalLink, HardDrive } from "lucide-react";
import type { EpisodeDownload } from "../lib/api";

interface DownloadListProps {
  downloads: EpisodeDownload[];
}

export function DownloadList({ downloads }: DownloadListProps) {
  if (!downloads || downloads.length === 0) {
    return (
      <p className="empty-state">Tautan unduhan belum tersedia untuk episode ini.</p>
    );
  }

  const grouped = downloads.reduce<Record<string, EpisodeDownload[]>>((acc, item) => {
    const key = item.quality || "Format Lainnya";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([quality, items]) => {
        const firstWithSize = items.find((i) => i.size);
        return (
          <div key={quality} className="index-list">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 pt-4">
              <div className="flex items-center gap-2.5">
                <span className="tag tag--signal">{quality}</span>
                {firstWithSize?.size && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted tabular-nums">
                    <HardDrive className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                    <span>{firstWithSize.size}</span>
                  </span>
                )}
              </div>
              <span className="text-xs text-muted tabular-nums">{items.length} mirror</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-3">
              {items.map((dl, idx) => {
                if (!dl.url) return null;
                return (
                  <a
                    key={`${quality}-${dl.provider}-${idx}`}
                    href={dl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip"
                  >
                    <span>{dl.provider || `Server ${idx + 1}`}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
