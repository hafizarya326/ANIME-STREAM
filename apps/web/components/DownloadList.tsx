import React from "react";
import { Download, ExternalLink, HardDrive } from "lucide-react";
import type { EpisodeDownload } from "../lib/api";

interface DownloadListProps {
  downloads: EpisodeDownload[];
}

export function DownloadList({ downloads }: DownloadListProps) {
  if (!downloads || downloads.length === 0) {
    return (
      <div className="panel p-6 text-center text-sm font-medium text-muted">
        Tautan unduhan tidak tersedia untuk episode ini.
      </div>
    );
  }

  // Group downloads by quality
  const grouped = downloads.reduce<Record<string, EpisodeDownload[]>>((acc, item) => {
    const key = item.quality || "Format Lainnya";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="panel p-5 sm:p-6">
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <div className="grid h-9 w-9 shrink-0 place-items-center bg-accent text-ink">
          <Download className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="label-jp text-[11px] text-accent">ダウンロード</span>
            <span className="kicker text-muted">Offline</span>
          </div>
          <h3 className="font-display text-xl uppercase tracking-poster text-paper leading-none mt-0.5">
            Unduh Episode (Download Mirrors)
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {Object.entries(grouped).map(([quality, items]) => {
          const firstWithSize = items.find((i) => i.size);
          return (
            <div
              key={quality}
              className="border border-line bg-ink p-3.5 transition-colors hover:border-paper/40"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="tag bg-accent text-ink font-display text-xs tracking-wider px-2.5 py-0.5">
                    {quality}
                  </span>
                  {firstWithSize?.size && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-muted">
                      <HardDrive className="h-3.5 w-3.5 text-accent" />
                      {firstWithSize.size}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {items.length} mirror
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {items.map((dl, idx) => {
                  if (!dl.url) return null;
                  return (
                    <a
                      key={`${quality}-${dl.provider}-${idx}`}
                      href={dl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-line bg-ink-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-paper transition-all hover:border-accent hover:bg-accent hover:text-ink"
                    >
                      <span>{dl.provider || `Server ${idx + 1}`}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
