"use client";

import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";
import { loadCatalog, type CatalogPages } from "../lib/catalog";
import { mergePlayableItems } from "../lib/unified";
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

type ListingAnime = AnimeItem & { source?: Source };

interface AnimeListWithLoadMoreProps {
  source: Source;
  query?: string;
  initialItems: ListingAnime[];
  initialPagination?: Pagination;
  catalogPages?: CatalogPages;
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
  initialPagination = { currentPage: 1, nextPage: null, hasNextPage: false, totalPages: null },
  catalogPages,
  mode = "listing",
  genreId,
  browseQuery,
  editorial = false,
}: AnimeListWithLoadMoreProps) {
  const [items, setItems] = useState(() =>
    mergePlayableItems(initialItems.map(item => ({ ...item, source: item.source ?? source }))),
  );
  const [pagination, setPagination] = useState<Pagination>(initialPagination);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pages, setPages] = useState(catalogPages);
  const hasNext = pages ? Object.keys(pages).length > 0 : pagination.hasNextPage;
  const useKomaGrid = editorial && items.length >= 7;

  const loadMore = useCallback(async () => {
    if (loading || !hasNext) return;
    const targetPage = pagination.nextPage ?? pagination.currentPage + 1;

    setLoading(true);
    setError(null);
    try {
      if (pages) {
        const batch = await loadCatalog(pages, getOngoing, browseQuery?.status === "ongoing");
        setItems(prev => mergePlayableItems([...prev, ...batch.items]));
        setPages(batch.next);
        if (batch.retry) setError("Sebagian judul gagal dimuat. Tekan Muat lebih banyak untuk mencoba lagi.");
        return;
      }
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

      if ((response.data as { supported?: boolean })?.supported === false) {
        setError((response.data as { note?: string }).note ?? "Filter tidak didukung.");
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
        setPagination((prev) => ({ ...prev, hasNextPage: false, nextPage: null }));
        return;
      }

      setItems(prev => mergePlayableItems([
        ...prev,
        ...incoming.map(item => ({ ...item, source })),
      ]));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat data. Coba lagi nanti.",
      );
    } finally {
      setLoading(false);
    }
  }, [loading, hasNext, pages, pagination, query, source, mode, genreId, browseQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
        <span className="figure text-2xl text-ink">
          {items.length}
          <span className="ml-2 font-sans text-sm font-normal text-muted">judul</span>
        </span>
        {pagination.totalPages && pagination.currentPage ? (
          <span className="text-xs text-muted tabular-nums">
            Halaman {pagination.currentPage} dari {pagination.totalPages}
          </span>
        ) : null}
      </div>

      <div className={useKomaGrid ? "koma-grid" : "poster-grid"}>
        {items.map((anime, idx) => {
          const itemSource = anime.source ?? source;
          return (
            <AnimeCard
              key={`${itemSource}-${anime.id}`}
              anime={anime}
              source={itemSource}
              ribbon={itemSource === "lendrive" ? "Info & unduh" : undefined}
              featured={useKomaGrid && idx === 0}
              sizes={
                useKomaGrid && idx === 0
                  ? "(max-width: 640px) 120px, (max-width: 1024px) 66vw, 40vw"
                  : undefined
              }
            />
          );
        })}
      </div>

      {error && (
        <p className="empty-state text-accent-text">{error}</p>
      )}

      {hasNext && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            aria-busy={loading}
            className="btn btn-ghost"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memuat…</span>
              </>
            ) : (
              <span>Muat lebih banyak</span>
            )}
          </button>
        </div>
      )}

      {!hasNext && !error && (
        <p className="pt-2 text-center text-sm text-muted">
          Tidak ada halaman berikutnya dari sumber yang tersedia
        </p>
      )}
    </div>
  );
}
