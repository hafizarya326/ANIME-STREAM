import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  action?: React.ReactNode;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Terjadi Kendala",
  message,
  action,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="panel relative overflow-hidden p-8 text-center sm:p-12">
      <div className="speedlines pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-lg">
        <div className="mx-auto mb-4 flex items-center justify-center gap-3">
          <div className="grid h-14 w-14 place-items-center border-2 border-accent bg-accent text-ink shadow-sticker-paper">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <span className="tag label-jp -rotate-3 border border-paper bg-ink text-accent">
            エラー / ERROR
          </span>
        </div>

        <h3 className="title-poster text-2xl sm:text-4xl text-paper">
          {title}
        </h3>

        <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-muted">
          {message}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="btn btn-primary"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
          )}

          <Link href="/" className="btn btn-dark">
            <Home className="h-4 w-4" />
            <span>Ke Beranda</span>
          </Link>

          {action}
        </div>
      </div>
    </div>
  );
}
