import React from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { ResponseMeta } from "../lib/api";

interface FallbackBannerProps {
  meta?: ResponseMeta;
}

export function FallbackBanner({ meta }: FallbackBannerProps) {
  if (!meta?.fallbackUsed) return null;

  return (
    <div className="flex flex-col gap-2.5 border border-line border-l-4 border-l-accent bg-ink-2 px-4 py-3 text-paper sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center bg-accent text-ink">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="space-y-0.5 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="tag label-jp bg-ink text-accent border border-accent/60">
              切替
            </span>
            <span className="font-extrabold uppercase tracking-wider text-accent">
              Mode Cadangan Aktif
            </span>
          </div>
          <p className="text-muted">
            Sumber utama <strong className="text-paper">{meta.originalSource}</strong> sedang dibatasi atau bermasalah.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted">
        <span>Dialihkan</span>
        <ArrowRight className="h-3.5 w-3.5 text-accent" />
        <span className="border border-paper bg-paper px-2.5 py-0.5 text-ink">
          {meta.actualSource}
        </span>
      </div>
    </div>
  );
}
