import { CatalogNav } from "../../components/CatalogNav";
import { OfficialEpisodes } from "../../components/OfficialEpisodes";
import { loadCatalog } from "../../lib/catalog";
import { X } from "lucide-react";
import { AnimeListWithLoadMore } from "../../components/AnimeListWithLoadMore";
import { ErrorState } from "../../components/ErrorState";
import { FallbackBanner } from "../../components/FallbackBanner";

import {
  DEFAULT_SOURCE,
  browseAnime,
  getGenreAnime,
  getGenres,
  type Pagination as ApiPagination,
} from "../../lib/api";
import { SOURCE_FILTERS } from "../../lib/filters";

interface PageProps {
  searchParams?: Record<string, string | string[]>;
}

const getParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;
const parsePage = (value?: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const buildHref = (
  params: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
): string => {
  const merged: Record<string, string | undefined> = { ...params, ...overrides };
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `/browse?${qs}` : "/browse";
};

export default async function BrowsePage({ searchParams }: PageProps) {
  const raw = {
    genre: getParam(searchParams?.genre),
    status: getParam(searchParams?.status),
    sort: getParam(searchParams?.sort),
    q: getParam(searchParams?.q)?.trim(),
    page: getParam(searchParams?.page),
  };
  const source = DEFAULT_SOURCE;
  const page = parsePage(raw.page);
  const filters = SOURCE_FILTERS[source];
  const activeGenre = raw.genre || undefined;
  const activeStatus = raw.status || undefined;
  const activeSort = raw.sort || undefined;
  const activeQuery = raw.q || undefined;

  const currentParams: Record<string, string | undefined> = {
    genre: activeGenre,
    status: activeStatus,
    sort: activeSort,
    q: activeQuery,
  };

  const genresResult = filters.genreSupported ? await getGenres(source) : null;
  const genres = genresResult?.data?.genres ?? [];

  const ongoing = activeStatus === "ongoing";
  const catalog = activeGenre || (activeStatus && !ongoing) || activeSort || activeQuery
    ? null
    : await loadCatalog({ otakudesu: page, oploverz: page, lendrive: ongoing ? page : undefined }, undefined, ongoing);
  const resultsResponse = catalog ? { data: null, error: undefined } : activeGenre
    ? await getGenreAnime(source, activeGenre, page, activeSort)
    : await browseAnime(source, {
        status: activeStatus,
        sort: activeSort,
        q: activeQuery,
        page,
      });
  const results = resultsResponse.data;
  const items = catalog?.items ?? results?.items ?? [];
  const pagination: ApiPagination =
    results?.pagination ?? {
      currentPage: page,
      nextPage: null,
      hasNextPage: false,
      totalPages: null,
    };

  const title = activeGenre
    ? `Genre: ${genres.find((g) => g.id === activeGenre)?.title ?? activeGenre}`
    : activeQuery
      ? `Pencarian “${activeQuery}”`
      : "Jelajah anime";
  return (
    <div className="shell browse-page space-y-8 pb-8 pt-6 md:pt-8">
      {(results?.meta || genresResult?.data?.meta) && (
        <FallbackBanner
          meta={
            (results?.meta ?? genresResult?.data?.meta) as {
              fallbackUsed: boolean;
              originalSource: string;
              actualSource: string;
            }
          }
        />
      )}

      <section>
        <h1>{title}</h1>
        <CatalogNav key={activeStatus ?? "all"} browse status={activeStatus} official={<OfficialEpisodes />}>
        {ongoing && catalog && <p className="catalog-note">Judul berlabel Info &amp; unduh mungkin tanpa pemutar.</p>}
        {(activeQuery || activeSort || activeGenre) && <a className="chip" href="/browse">Atur ulang filter</a>}
        {/* Genre strip */}
        {filters.genreSupported && genres.length > 0 && (
          <div className="border-b border-line py-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="label">Genre ({genres.length})</span>
              {activeGenre && (
                <a
                  href={buildHref(currentParams, { genre: undefined, page: undefined })}
                  className="text-xs font-medium text-accent-text hover:underline"
                >
                  Hapus genre terpilih
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => {
                const isActive = genre.id === activeGenre;
                return (
                  <a
                    key={genre.id}
                    href={
                      isActive
                        ? buildHref(currentParams, { genre: undefined, page: undefined })
                        : buildHref(currentParams, { genre: genre.id, page: undefined })
                    }
                    className={`chip ${isActive ? "is-active" : ""}`}
                  >
                    <span>{genre.title}</span>
                    {isActive && <X className="h-3.5 w-3.5" aria-hidden="true" />}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <div>
          {(resultsResponse.error || catalog) && !items.length ? (
            <ErrorState
              message={resultsResponse.error ?? "Katalog belum tersedia. Coba muat ulang."}
              action={
                <a href="/browse" className="btn btn-primary">
                  Muat ulang
                </a>
              }
            />
          ) : items.length === 0 ? (
            <p className="empty-state">
              Tidak ada anime yang cocok dengan filter ini. Atur ulang filter atau pilih genre lain.
            </p>
          ) : (
            <AnimeListWithLoadMore
              key={`browse-${catalog ? "all" : "filtered"}-${activeGenre ?? ""}-${activeStatus ?? ""}-${activeSort ?? ""}-${activeQuery ?? ""}-${page}`}
              source={source}
              initialItems={items}
              catalogPages={catalog?.next}
              initialPagination={pagination}
              mode={activeGenre ? "genre" : "browse"}
              genreId={activeGenre}
              browseQuery={{ status: activeStatus, sort: activeSort, q: activeQuery }}
            />
          )}
        </div>
        </CatalogNav>
      </section>
    </div>
  );
}
