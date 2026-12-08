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
    hasNextPage === false ||
    (typeof totalPages === "number" ? currentPage >= totalPages : false);

  const prevPage = Math.max(1, currentPage - 1);
  const nextPage = currentPage + 1;

  if (prevDisabled && nextDisabled) return null;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
      <div className="flex items-baseline gap-3">
        <span className="figure text-2xl text-ink">{currentPage}</span>
        {totalPages ? (
          <span className="text-sm text-muted">dari {totalPages} halaman</span>
        ) : null}
      </div>

      <div className="flex items-center gap-2.5">
        <PageButton
          disabled={prevDisabled}
          href={buildHref && !prevDisabled ? buildHref(prevPage) : undefined}
          label="Sebelumnya"
          icon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
        />
        <PageButton
          disabled={nextDisabled}
          href={buildHref && !nextDisabled ? buildHref(nextPage) : undefined}
          label="Berikutnya"
          icon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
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
      <span
        aria-disabled="true"
        className="btn btn-sm btn-ghost opacity-45"
      >
        {!reverse && icon}
        <span>{label}</span>
        {reverse && icon}
      </span>
    );
  }

  return (
    <Link href={href} className="btn btn-sm btn-ghost">
      {!reverse && icon}
      <span>{label}</span>
      {reverse && icon}
    </Link>
  );
}
