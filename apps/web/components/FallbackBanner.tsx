import React from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { ResponseMeta } from "../lib/api";

interface FallbackBannerProps {
  meta?: ResponseMeta;
}

export function FallbackBanner({ meta }: FallbackBannerProps) {
  if (!meta?.fallbackUsed) return null;

  return (
    <div className="flex flex-col gap-2.5 border border-frame bg-paper-2 px-4 py-3 text-ink sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-accent-text" aria-hidden="true" />
        <div className="space-y-0.5 text-xs sm:text-sm">
          <span className="font-medium text-accent-text">Mode cadangan aktif</span>
          <p className="text-muted">
            Sumber utama{" "}
            <strong className="font-medium text-ink">{meta.originalSource}</strong>{" "}
            sedang dibatasi atau tidak merespons.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted">
        <span>Dialihkan ke</span>
        <ArrowRight className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
        <span className="tag tag--ink">{meta.actualSource}</span>
      </div>
    </div>
  );
}
