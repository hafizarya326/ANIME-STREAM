import { OfficialEpisodes } from "../../components/OfficialEpisodes";
import { loadCatalog } from "../../lib/catalog";
import { SlidersHorizontal, X } from "lucide-react";
import { AnimeListWithLoadMore } from "../../components/AnimeListWithLoadMore";
import { ErrorState } from "../../components/ErrorState";
import { FallbackBanner } from "../../components/FallbackBanner";
import { SectionHeader } from "../../components/SectionHeader";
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
      : activeStatus === "completed"
        ? "Anime tamat"
        : ongoing ? "Anime sedang tayang" : "Jelajah katalog";
  const subtitle = ongoing && catalog
    ? "Judul bertanda Info & unduh menyediakan daftar episode dan tautan unduhan jika tersedia. Pemutar belum tentu tersedia."
    : activeGenre
    ? `Katalog anime bergenre ${genres.find((g) => g.id === activeGenre)?.title ?? activeGenre} siap diputar.`
    : "Telusuri katalog lengkap dari episode pertama hingga tamat berdasarkan genre atau status tayang.";

  const hasActiveFilter = Boolean(
    activeGenre || activeStatus || activeSort || activeQuery,
  );

  return (
    <div className="shell space-y-8 pb-8 pt-6 md:pt-8">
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
        <SectionHeader
          title={title}
          subtitle={subtitle}
          action={catalog ? undefined :
            <span className="figure text-2xl text-ink">
              {pagination.totalPages ?? items.length}
              <span className="ml-2 font-sans text-sm font-normal text-muted">
                {pagination.totalPages ? "halaman" : "judul"}
              </span>
            </span>
          }
        />

        {/* Status & search controls */}
        <form
          action="/browse"
          method="get"
          className="flex flex-wrap items-end gap-3 border-y border-line py-4"
        >
          {activeGenre && <input type="hidden" name="genre" value={activeGenre} />}

          {!activeGenre && filters.statusOptions.length > 0 && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted">Status tayang</span>
              <select name="status" defaultValue={activeStatus ?? ""} className="field min-w-[160px] text-sm">
                <option value="">Semua status</option>
                {filters.statusOptions
                  .map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
              </select>
            </label>
          )}

          {filters.searchCombinesWithFilters && !activeGenre && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted">Kata kunci</span>
              <input
                type="text"
                name="q"
                defaultValue={activeQuery}
                placeholder="Cari judul…"
                className="field w-52 text-sm"
              />
            </label>
          )}

          <button type="submit" className="btn btn-primary btn-sm">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Terapkan filter</span>
          </button>

          {hasActiveFilter && (
            <a href="/browse" className="btn btn-sm btn-ghost">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Atur ulang</span>
            </a>
          )}
        </form>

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

        {ongoing && catalog && page === 1 && <OfficialEpisodes />}
        <div className="mt-8">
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
      </section>
    </div>
  );
}
