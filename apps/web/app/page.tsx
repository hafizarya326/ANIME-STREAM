import { Suspense } from "react";
import Link from "next/link";
import { Radio } from "lucide-react";
import { AnimeCard } from "../components/AnimeCard";
import { AnimeListWithLoadMore } from "../components/AnimeListWithLoadMore";
import { ErrorState } from "../components/ErrorState";
import { FallbackBanner } from "../components/FallbackBanner";
import { HeroSection } from "../components/HeroSection";
import { RankedRail } from "../components/RankedRail";
import { SectionHeader } from "../components/SectionHeader";
import { SourceSwitcher } from "../components/SourceSwitcher";
import {
  SOURCES,
  getOngoing,
  isValidSource,
  pickSource,
  searchAnime,
  type AnimeItem,
  type Pagination as ApiPagination,
  type Source,
} from "../lib/api";

interface PageProps {
  searchParams?: Record<string, string | string[]>;
}

interface GlobalSearchItem extends AnimeItem {
  source: Source;
}

const getParam = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);
const parsePage = (value?: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

// Priority order for deduplicating identical titles across sources:
// working streaming sources first, download-only Lendrive last.
const SOURCE_STREAM_PRIORITY: Record<Source, number> = {
  otakudesu: 50,
  nekokun: 48,
  kuramanime: 25,
  oploverz: 20,
  lendrive: 10,
};

const normalizeTitleKey = (title: string): string =>
  title
    .toLowerCase()
    .replace(/\((uncen|dual subs|sub indo|subtitle indonesia)\)/gi, "")
    .replace(/\b(subtitle indonesia|sub indo)\b/gi, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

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

const mergeGlobalSearch = (
  entries: GlobalSearchItem[],
  query: string,
): GlobalSearchItem[] => {
  const byTitle = new Map<string, GlobalSearchItem>();

  for (const entry of entries) {
    if (!entry.id) continue;
    const key = normalizeTitleKey(entry.title) || `${entry.source}:${entry.id}`;
    const existing = byTitle.get(key);

    if (!existing) {
      byTitle.set(key, entry);
      continue;
    }

    const incomingRank =
      SOURCE_STREAM_PRIORITY[entry.source] + (entry.poster ? 8 : 0);
    const existingRank =
      SOURCE_STREAM_PRIORITY[existing.source] + (existing.poster ? 8 : 0);

    if (incomingRank > existingRank) {
      byTitle.set(key, {
        ...entry,
        poster: entry.poster || existing.poster,
        score: entry.score ?? existing.score,
        type: entry.type || existing.type,
        episodes: entry.episodes ?? existing.episodes,
      });
    } else {
      byTitle.set(key, {
        ...existing,
        poster: existing.poster || entry.poster,
        score: existing.score ?? entry.score,
        type: existing.type || entry.type,
        episodes: existing.episodes ?? entry.episodes,
      });
    }
  }

  return Array.from(byTitle.values()).sort((a, b) => {
    const scoreA =
      relevanceScore(a.title, query) +
      SOURCE_STREAM_PRIORITY[a.source] +
      (a.poster ? 6 : 0);
    const scoreB =
      relevanceScore(b.title, query) +
      SOURCE_STREAM_PRIORITY[b.source] +
      (b.poster ? 6 : 0);
    if (scoreA !== scoreB) return scoreB - scoreA;
    return a.title.localeCompare(b.title);
  });
};

const buildSearchScopeHref = (
  query: string,
  navSource: Source,
  scope: "all" | Source,
): string => {
  const params = new URLSearchParams();
  params.set("q", query);
  params.set("source", navSource);
  if (scope !== "all") {
    params.set("scope", scope);
  }
  return `/?${params.toString()}`;
};

export default async function AnimeHomePage({ searchParams }: PageProps) {
  const query = getParam(searchParams?.q)?.trim();
  const page = parsePage(getParam(searchParams?.page));
  const source = pickSource(getParam(searchParams?.source));
  const scopeParam = getParam(searchParams?.scope);
  const activeScope: "all" | Source = isValidSource(scopeParam)
    ? scopeParam
    : "all";

  // -------------------- GLOBAL SEARCH MODE --------------------
  if (query) {
    const settled = await Promise.allSettled(
      SOURCES.map(async (src) => ({
        requestedSource: src.id,
        result: await searchAnime(src.id, query, page),
      })),
    );

    const perSourceItems: Record<Source, GlobalSearchItem[]> = {
      otakudesu: [],
      nekokun: [],
      lendrive: [],
      kuramanime: [],
      oploverz: [],
    };
    const perSourcePagination: Partial<Record<Source, ApiPagination>> = {};
    const failedSources: string[] = [];
    let firstError: string | null = null;

    for (const outcome of settled) {
      if (outcome.status === "rejected") {
        firstError ??= "Gagal melakukan pencarian global.";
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

      const mapped = (data.items ?? [])
        .filter((item) => Boolean(item.id))
        .map<GlobalSearchItem>((item) => ({
          ...item,
          source: actualSource,
        }));

      if (perSourceItems[actualSource].length === 0) {
        perSourceItems[actualSource] = mapped;
        perSourcePagination[actualSource] = data.pagination;
      }
    }

    const globalItems = mergeGlobalSearch(
      [
        ...perSourceItems.otakudesu,
        ...perSourceItems.nekokun,
        ...perSourceItems.kuramanime,
        ...perSourceItems.oploverz,
        ...perSourceItems.lendrive,
      ],
      query,
    );

    const allFailed =
      failedSources.length === SOURCES.length && globalItems.length === 0;
    const singleSourceItems =
      activeScope === "all" ? [] : perSourceItems[activeScope];
    const singleSourcePagination: ApiPagination =
      (activeScope !== "all" ? perSourcePagination[activeScope] : undefined) ?? {
        currentPage: page,
        nextPage: null,
        hasNextPage: false,
        totalPages: null,
      };

    return (
      <div className="page-shell space-y-10 pt-6 md:pt-8">
        {/* Global Search Source Filter Bar */}
        <div className="border border-line bg-ink-2 px-4 py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center border border-accent bg-accent text-ink">
                <Radio className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="label-jp text-[11px] text-accent">横断検索</span>
                  <span className="kicker text-muted">Global Search · {SOURCES.length} API</span>
                </div>
                <h4 className="font-display text-lg uppercase tracking-poster text-paper leading-none mt-0.5">
                  Prioritas Stream Aktif
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildSearchScopeHref(query, source, "all")}
                aria-current={activeScope === "all" ? "page" : undefined}
                className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-150 ${
                  activeScope === "all"
                    ? "-translate-y-0.5 border-accent bg-accent text-ink shadow-sticker-paper"
                    : "border-line bg-ink text-muted hover:border-paper hover:text-paper"
                }`}
              >
                <span>Semua Sumber</span>
                <span
                  className={`px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                    activeScope === "all"
                      ? "bg-ink text-accent"
                      : "bg-ink-3 text-muted"
                  }`}
                >
                  {globalItems.length}
                </span>
              </a>

              {SOURCES.map((src) => {
                const isActive = activeScope === src.id;
                const count = perSourceItems[src.id].length;
                return (
                  <a
                    key={src.id}
                    href={buildSearchScopeHref(query, source, src.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-150 ${
                      isActive
                        ? "-translate-y-0.5 border-accent bg-accent text-ink shadow-sticker-paper"
                        : "border-line bg-ink text-muted hover:border-paper hover:text-paper"
                    }`}
                  >
                    <span>{src.label}</span>
                    <span
                      className={`px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                        isActive
                          ? "bg-ink text-accent"
                          : "bg-ink-3 text-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <section className="space-y-6">
          <SectionHeader
            title={`Hasil Pencarian "${query}"`}
            subtitle={
              activeScope === "all"
                ? "Digabung dari semua sumber — prioritas otomatis ke Otakudesu & Nekokun yang punya stream aktif"
                : `Menampilkan hasil pencarian khusus dari sumber ${activeScope}`
            }
            badge={activeScope === "all" ? "Global" : activeScope}
            jp="検索結果"
            action={
              <Link
                href={`/?source=${source}`}
                className="btn btn-dark min-h-[38px] text-xs"
              >
                ← Beranda
              </Link>
            }
          />

          {allFailed ? (
            <ErrorState
              message={firstError ?? "Gagal memuat hasil pencarian global."}
              action={
                <a
                  href={`/?q=${encodeURIComponent(query)}&source=${source}`}
                  className="btn btn-primary"
                >
                  Coba Lagi
                </a>
              }
            />
          ) : activeScope !== "all" ? (
            singleSourceItems.length === 0 ? (
              <div className="panel border-dashed p-12 text-center text-sm font-medium text-muted">
                Tidak ada hasil untuk &ldquo;{query}&rdquo; di sumber {activeScope}. Pilih{" "}
                <a
                  href={buildSearchScopeHref(query, source, "all")}
                  className="font-bold text-accent underline"
                >
                  Semua Sumber
                </a>{" "}
                untuk melihat hasil dari sumber lain.
              </div>
            ) : (
              <AnimeListWithLoadMore
                key={`search-${activeScope}-${query}-${page}`}
                source={activeScope}
                query={query}
                initialItems={singleSourceItems}
                initialPagination={singleSourcePagination}
              />
            )
          ) : globalItems.length === 0 ? (
            <div className="panel border-dashed p-12 text-center text-sm font-medium text-muted">
              Tidak ada anime yang ditemukan untuk &ldquo;{query}&rdquo; di semua sumber. Coba gunakan kata kunci judul Jepang atau Inggris yang lebih singkat.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="tag bg-accent text-ink font-display text-sm tracking-wider px-3 py-1">
                  {globalItems.length} JUDUL DITEMUKAN
                </div>
                <span className="font-mono text-xs uppercase tracking-wider text-muted">
                  Klik kartu langsung menuju sumber stream terkait
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 2xl:grid-cols-6">
                {globalItems.map((anime) => (
                  <AnimeCard
                    key={`${anime.source}-${anime.id}`}
                    anime={anime}
                    source={anime.source}
                    ribbon={anime.source === "lendrive" ? "x265 DL" : undefined}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // -------------------- ONGOING HOMEPAGE MODE --------------------
  const response = await getOngoing(source, page);

  const data = response.data;
  const pagination: ApiPagination =
    data?.pagination ?? {
      currentPage: page,
      nextPage: null,
      hasNextPage: false,
      totalPages: null,
    };
  const items = data?.items ?? [];
  const featuredAnime = page === 1 && items.length > 0 ? items[0] : null;

  const title = "Anime Ongoing Terbaru";
  const subtitle = `Daftar rilis episode mingguan terupdate dari provider ${source}`;
  const badge = "Ongoing";

  return (
    <div>
      {/* Full-bleed Rotating Hero Banner on Homepage Page 1 */}
      {featuredAnime && (
        <HeroSection
          anime={featuredAnime}
          slides={items.slice(0, 5)}
          source={source}
        />
      )}

      <div className="page-shell space-y-12 pt-8">
        {/* Fallback Banner when upstream failover occurred */}
        {data?.meta && <FallbackBanner meta={data.meta} />}

        {/* Source Switcher Control Bar */}
        <Suspense
          fallback={
            <div className="h-16 border border-line bg-ink-2 skeleton" />
          }
        >
          <SourceSwitcher currentSource={source} />
        </Suspense>

        {/* Big-Number Horizontal Snap Rail for Latest Ongoing */}
        {page === 1 && items.length >= 4 && (
          <section className="space-y-6 reveal">
            <SectionHeader
              title="Update Terbaru"
              subtitle={`Sorotan rilis terbaru dari ${source}`}
              badge="Hot"
              jp="今週の注目"
              action={
                <Link
                  href={`/schedule?source=${source}`}
                  className="btn btn-dark min-h-[38px] text-xs"
                >
                  Jadwal →
                </Link>
              }
            />
            <RankedRail items={items.slice(0, 10)} source={source} />
          </section>
        )}

        {/* Editorial Anime Grid Section */}
        <section className="space-y-6">
          <SectionHeader
            title={title}
            subtitle={subtitle}
            badge={badge}
            jp="放送中一覧"
            action={
              <Link
                href={`/browse?source=${source}`}
                className="btn btn-dark min-h-[38px] text-xs"
              >
                Jelajah →
              </Link>
            }
          />

          {response.error && !items.length ? (
            <ErrorState
              message={response.error}
              action={
                <a href={`/?source=${source}`} className="btn btn-primary">
                  Muat Ulang Halaman
                </a>
              }
            />
          ) : items.length === 0 ? (
            <div className="panel border-dashed p-12 text-center text-sm font-medium text-muted">
              Tidak ada anime yang ditemukan untuk sumber ini. Silakan ganti provider sumber di atas.
            </div>
          ) : (
            <AnimeListWithLoadMore
              // Remount on source/page change — the client component holds
              // the list in state, so a stale instance would keep showing the
              // previous listing after client-side navigation.
              key={`home-${source}-${page}`}
              source={source}
              initialItems={items}
              initialPagination={pagination}
            />
          )}
        </section>
      </div>
    </div>
  );
}
