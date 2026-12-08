import Link from "next/link";
import { AnimeCard } from "../components/AnimeCard";
import { AnimeListWithLoadMore } from "../components/AnimeListWithLoadMore";
import { ErrorState } from "../components/ErrorState";
import { FallbackBanner } from "../components/FallbackBanner";
import { HeroSection } from "../components/HeroSection";
import { SectionHeader } from "../components/SectionHeader";
import {
  DEFAULT_SOURCE,
  getOngoing,
  isValidSource,
  searchAnime,
  type Pagination as ApiPagination,
  type Source,
} from "../lib/api";
import {
  PLAYABLE_SOURCES,
  SOURCE_PRIORITY,
  mergePlayableItems,
  normalizeTitleKey,
  type PlayableAnimeItem,
} from "../lib/unified";

interface PageProps {
  searchParams?: Record<string, string | string[]>;
}

const getParam = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);
const parsePage = (value?: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const relevanceScore = (title: string, query: string): number => {
  const normTitle = normalizeTitleKey(title);
  const normQuery = normalizeTitleKey(query);
  if (!normTitle || !normQuery) return 0;
  if (normTitle === normQuery) return 100;
  if (normTitle.startsWith(normQuery)) return 65;
  if (normTitle.includes(normQuery)) return 40;
  const words = normQuery.split(" ").filter((w) => w.length >= 2);
  if (words.length > 0 && words.every((w) => normTitle.includes(w))) return 20;
  return 0;
};

export default async function AnimeHomePage({ searchParams }: PageProps) {
  const query = getParam(searchParams?.q)?.trim();
  const page = parsePage(getParam(searchParams?.page));

  // -------------------- UNIFIED PLAYABLE SEARCH MODE --------------------
  if (query) {
    const settled = await Promise.allSettled(
      PLAYABLE_SOURCES.map(async (src) => ({
        requestedSource: src,
        result: await searchAnime(src, query, page),
      })),
    );

    const collected: PlayableAnimeItem[] = [];
    const failedSources: string[] = [];
    let firstError: string | null = null;

    for (const outcome of settled) {
      if (outcome.status === "rejected") {
        firstError ??= "Gagal melakukan pencarian.";
        continue;
      }

      const { requestedSource, result } = outcome.value;
      const data = result.data;

      if (!data) {
        if (result.status !== 404) {
          failedSources.push(requestedSource);
          if (result.error && !firstError) firstError = result.error;
        }
        continue;
      }

      const actualSource: Source =
        data.meta?.fallbackUsed && isValidSource(data.meta.actualSource)
          ? data.meta.actualSource
          : requestedSource;

      if (SOURCE_PRIORITY[actualSource] === 0) continue;

      for (const item of data.items ?? []) {
        if (!item.id) continue;
        collected.push({ ...item, source: actualSource });
      }
    }

    const searchResults = mergePlayableItems(collected).sort((a, b) => {
      const scoreA =
        relevanceScore(a.title, query) +
        SOURCE_PRIORITY[a.source] +
        (a.poster ? 6 : 0);
      const scoreB =
        relevanceScore(b.title, query) +
        SOURCE_PRIORITY[b.source] +
        (b.poster ? 6 : 0);
      if (scoreA !== scoreB) return scoreB - scoreA;
      return a.title.localeCompare(b.title);
    });

    const allFailed =
      failedSources.length === PLAYABLE_SOURCES.length && searchResults.length === 0;

    return (
      <div className="shell space-y-10 pb-8 pt-6 md:pt-8">
        <section>
          <SectionHeader
            title={`Hasil pencarian “${query}”`}
            subtitle="Judul anime dengan episode dan streaming aktif siap diputar."
            action={
              <Link href="/" className="btn btn-sm btn-ghost">
                Kembali ke beranda
              </Link>
            }
          />

          {allFailed ? (
            <ErrorState
              message={firstError ?? "Gagal memuat hasil pencarian."}
              action={
                <a href={`/?q=${encodeURIComponent(query)}`} className="btn btn-primary">
                  Coba lagi
                </a>
              }
            />
          ) : searchResults.length === 0 ? (
            <p className="empty-state">
              Tidak ada anime yang cocok untuk “{query}”. Coba kata kunci judul
              Jepang atau Inggris yang lebih singkat.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
                <span className="figure text-2xl text-ink">
                  {searchResults.length}
                  <span className="ml-2 font-sans text-sm font-normal text-muted">
                    judul ditemukan
                  </span>
                </span>
                <span className="text-xs text-muted">
                  Pilih poster untuk melihat episode dan memutar langsung
                </span>
              </div>

              <div className="poster-grid">
                {searchResults.map((anime) => (
                  <AnimeCard
                    key={`${anime.source}-${anime.id}`}
                    anime={anime}
                    source={anime.source}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // -------------------- UNIFIED PLAYABLE HOMEPAGE MODE --------------------
  const [otakudesuRes, oploverzRes] = await Promise.allSettled([
    getOngoing(DEFAULT_SOURCE, page),
    page === 1 ? getOngoing("oploverz", 1) : Promise.resolve(null),
  ]);

  const primaryData =
    otakudesuRes.status === "fulfilled" ? otakudesuRes.value.data : null;
  const primaryError =
    otakudesuRes.status === "fulfilled" ? otakudesuRes.value.error : undefined;

  const secondaryData =
    oploverzRes.status === "fulfilled" && oploverzRes.value
      ? oploverzRes.value.data
      : null;

  const collected: PlayableAnimeItem[] = [];
  for (const item of primaryData?.items ?? []) {
    if (item.id) collected.push({ ...item, source: DEFAULT_SOURCE });
  }
  for (const item of secondaryData?.items ?? []) {
    if (item.id) collected.push({ ...item, source: "oploverz" });
  }

  const unifiedItems = mergePlayableItems(collected);
  const pagination: ApiPagination =
    primaryData?.pagination ?? {
      currentPage: page,
      nextPage: null,
      hasNextPage: false,
      totalPages: null,
    };

  const featuredAnime =
    page === 1 && unifiedItems.length > 0 ? unifiedItems[0] : null;

  return (
    <div>
      {featuredAnime && (
        <HeroSection
          anime={featuredAnime}
          slides={unifiedItems.slice(0, 5)}
          source={featuredAnime.source}
        />
      )}

      <div className="shell space-y-10 pt-8">
        {primaryData?.meta && <FallbackBanner meta={primaryData.meta} />}

        <section className="section section--tight">
          <SectionHeader
            title="Tayang musim ini"
            subtitle="Rilis episode terbaru dengan takarir Bahasa Indonesia siap diputar langsung."
            action={
              <Link href="/browse" className="btn btn-sm btn-ghost">
                Jelajah katalog
              </Link>
            }
          />

          {primaryError && unifiedItems.length === 0 ? (
            <ErrorState
              message={primaryError}
              action={
                <a href="/" className="btn btn-primary">
                  Muat ulang halaman
                </a>
              }
            />
          ) : unifiedItems.length === 0 ? (
            <p className="empty-state">
              Daftar anime belum tersedia saat ini. Muat ulang beberapa saat lagi.
            </p>
          ) : (
            <AnimeListWithLoadMore
              key={`home-unified-${page}`}
              source={DEFAULT_SOURCE}
              initialItems={unifiedItems}
              initialPagination={pagination}
              editorial={page === 1}
            />
          )}
        </section>
      </div>
    </div>
  );
}
