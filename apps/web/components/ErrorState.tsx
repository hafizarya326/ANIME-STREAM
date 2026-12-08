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
  title = "Data tidak dapat dimuat",
  message,
  action,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="panel p-8 sm:p-10">
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <div className="flex items-center justify-center gap-2 text-accent-text">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          <h3 className="text-ink">{title}</h3>
        </div>

        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
          {message}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn btn-primary">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Coba lagi</span>
            </button>
          )}

          <Link href="/" className="btn btn-ghost">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke beranda</span>
          </Link>

          {action}
        </div>
      </div>
    </div>
  );
}
