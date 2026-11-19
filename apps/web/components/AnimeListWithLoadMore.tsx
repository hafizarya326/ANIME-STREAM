"use client";

import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";
import { AnimeCard } from "./AnimeCard";
import {
  browseAnime,
  getGenreAnime,
  getOngoing,
  searchAnime,
  type AnimeItem,
  type Pagination,
  type Source,
} from "../lib/api";

interface AnimeListWithLoadMoreProps {
  source: Source;
  query?: string;
  initialItems: AnimeItem[];
  initialPagination: Pagination;
  /** "listing" = ongoing/search (default). "genre" = genre browse. "browse" = status/sort directory. */
  mode?: "listing" | "genre" | "browse";
  genreId?: string;
  browseQuery?: { status?: string; sort?: string; q?: string };
  editorial?: boolean;
}

export function AnimeListWithLoadMore({
  source,
  query,
  initialItems,
  initialPagination,
  mode = "listing",
  genreId,
  browseQuery,
  editorial = true,
}: AnimeListWithLoadMoreProps) {
  const [items, setItems] = useState<AnimeItem[]>(initialItems ?? []);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasNext = Boolean(pagination?.hasNextPage) && !loading;

  const loadMore = useCallback(async () => {
    if (loading || !pagination?.hasNextPage) return;
    const targetPage = pagination.nextPage ?? pagination.currentPage + 1;

    setLoading(true);
    setError(null);
    try {
      const response =
        mode === "browse"
          ? await browseAnime(source, { ...browseQuery, page: targetPage })
          : mode === "genre"
            ? await getGenreAnime(source, genreId ?? "", targetPage, browseQuery?.sort)
            : query
              ? await searchAnime(source, query, targetPage)
              : await getOngoing(source, targetPage);

      if (response.error && !response.data) {
        setError(response.error);
        return;
      }

      // Directory browsing may be unsupported upstream (e.g. oploverz).
      if ((response.data as { supported?: boolean })?.supported === false) {
        setError((response.data as { note?: string }).note ?? "Filter tidak didukung untuk sumber ini.");
        setPagination((prev) => ({ ...prev, hasNextPage: false, nextPage: null }));
        return;
      }

      const incoming = response.data?.items ?? [];
      setPagination(
        response.data?.pagination ?? {
          currentPage: targetPage,
          nextPage: null,
          hasNextPage: false,
          totalPages: pagination.totalPages,
        },
      );

      if (incoming.length === 0) {
        // Upstream says there is a next page but returned nothing — stop offering more.
        setPagination((prev) => ({ ...prev, hasNextPage: false, nextPage: null }));
        return;
      }

      setItems((prev) => {
        // Dedupe by anime id while preserving the API order across pages.
        const seen = new Set(prev.map((item) => item.id));
        const fresh = incoming.filter((item) => item.id && !seen.has(item.id));
        return [...prev, ...fresh];
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat data. Coba lagi nanti.",
      );
    } finally {
      setLoading(false);
    }
  }, [loading, pagination, query, source, mode, genreId, browseQuery]);

  const useEditorialGrid = editorial && items.length >= 5;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="tag bg-accent text-ink font-display text-sm tracking-wider px-3 py-1">
          {items.length} JUDUL
        </div>
        {pagination.totalPages && pagination.currentPage ? (
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
            Halaman {pagination.currentPage}
            {pagination.totalPages ? ` / ${pagination.totalPages}` : ""}
          </span>
        ) : null}
      </div>

      <div
        className={
          useEditorialGrid
            ? "editorial-grid"
            : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 2xl:grid-cols-6"
        }
      >
        {items.map((anime, idx) => (
          <AnimeCard
            key={`${source}-${anime.id}`}
            anime={anime}
            source={source}
            ribbon={mode === "listing" && !query && idx < 3 ? "NEW" : undefined}
          />
        ))}
      </div>

      {error && (
        <div className="border border-dashed border-accent/60 bg-ink-2 p-4 text-center text-xs font-semibold text-accent">
          {error}
        </div>
      )}

      {hasNext && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memuat...</span>
              </>
            ) : (
              <span>Muat Lebih Banyak</span>
            )}
          </button>
        </div>
      )}

      {!hasNext && !error && (
        <div className="flex items-center justify-center gap-3 pt-2 text-xs font-bold uppercase tracking-widest text-muted">
          <span className="h-px w-12 bg-line" aria-hidden="true" />
          <span>
            <span className="label-jp text-accent mr-1.5">終</span>· Semua Judul Ditampilkan
          </span>
          <span className="h-px w-12 bg-line" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
