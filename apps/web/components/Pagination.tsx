import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages?: number | null;
  hasNextPage?: boolean;
  buildHref?: (page: number) => string;
}

export function Pagination({
  currentPage,
  totalPages,
  hasNextPage,
  buildHref,
}: PaginationProps) {
  const prevDisabled = currentPage <= 1;
  const nextDisabled =
    hasNextPage === false || (typeof totalPages === "number" ? currentPage >= totalPages : false);

  const prevPage = Math.max(1, currentPage - 1);
  const nextPage = currentPage + 1;

  if (prevDisabled && nextDisabled) return null;

  return (
    <div className="panel mt-6 flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3">
        <span className="tag bg-accent text-ink font-display text-sm tracking-wider px-3 py-1">
          HALAMAN {currentPage}
        </span>
        {totalPages && (
          <span className="text-xs font-bold uppercase tracking-wider text-muted">
            dari {totalPages} halaman
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <PageButton
          disabled={prevDisabled}
          href={buildHref && !prevDisabled ? buildHref(prevPage) : undefined}
          label="Sebelumnya"
          icon={<ChevronLeft className="h-4 w-4" />}
        />
        <PageButton
          disabled={nextDisabled}
          href={buildHref && !nextDisabled ? buildHref(nextPage) : undefined}
          label="Berikutnya"
          icon={<ChevronRight className="h-4 w-4" />}
          reverse
        />
      </div>
    </div>
  );
}

function PageButton({
  href,
  label,
  disabled,
  icon,
  reverse = false,
}: {
  href?: string;
  label: string;
  disabled?: boolean;
  icon: React.ReactNode;
  reverse?: boolean;
}) {
  if (disabled || !href) {
    return (
      <span className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-1.5 border border-line/60 bg-ink px-4 text-xs font-bold uppercase tracking-wider text-muted/40">
        {!reverse && icon}
        <span>{label}</span>
        {reverse && icon}
      </span>
    );
  }

  return (
    <Link href={href} className="btn btn-dark text-sm">
      {!reverse && icon}
      <span>{label}</span>
      {reverse && icon}
    </Link>
  );
}
