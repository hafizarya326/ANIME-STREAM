import { CalendarClock, Radio } from "lucide-react";
import { AnimeCard } from "../../components/AnimeCard";
import { ErrorState } from "../../components/ErrorState";
import { SectionHeader } from "../../components/SectionHeader";
import {
  SOURCES,
  WEEK_DAYS,
  currentWibDay,
  getOngoing,
  getSchedule,
  isValidSource,
  pickSource,
  type ScheduleItem,
  type Source,
} from "../../lib/api";

interface PageProps {
  searchParams?: Record<string, string | string[]>;
}

interface AggregatedScheduleItem extends ScheduleItem {
  source: Source;
}

const getParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

const DAY_INDEX: Record<string, number> = {
  monday: 0,
  tuesday: 1,
  wednesday: 2,
  thursday: 3,
  friday: 4,
  saturday: 5,
  sunday: 6,
};

// Purely decorative kanji weekday stamps (Monday..Sunday).
const DAY_KANJI: Record<string, string> = {
  monday: "月",
  tuesday: "火",
  wednesday: "水",
  thursday: "木",
  friday: "金",
  saturday: "土",
  sunday: "日",
};

// Current wall-clock minutes since midnight in WIB (schedule times are WIB).
const wibMinutesNow = (): number => {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
    const [h, m] = parts.split(":").map(Number);
    return h * 60 + m;
  } catch {
    return 0;
  }
};

const minutesFromTime = (releaseTime: string): number | null => {
  const match = releaseTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

// "Sudah Tayang" vs "Akan Tayang" derived from the upstream WIB schedule time
// and the current WIB clock — never fabricated. Items without a time get no
// indicator (e.g. otakudesu schedule has none upstream).
const airStatusFor = (
  item: ScheduleItem,
  activeDay: string,
  today: string,
): "released" | "upcoming" | null => {
  if (!item.releaseTime) return null;
  const itemMinutes = minutesFromTime(item.releaseTime);
  if (itemMinutes === null) return null;
  const todayIdx = DAY_INDEX[today] ?? 0;
  const activeIdx = DAY_INDEX[activeDay] ?? todayIdx;
  const diff = (activeIdx - todayIdx + 7) % 7;
  if (diff === 0) {
    return itemMinutes <= wibMinutesNow() ? "released" : "upcoming";
  }
  return diff <= 6 && diff >= 5 ? "released" : "upcoming";
};

// Normalize title for cross-source deduplication & poster matching without
// merging distinct seasons.
const normalizeTitleKey = (title: string): string =>
  title
    .toLowerCase()
    .replace(/\((uncen|dual subs|sub indo|subtitle indonesia)\)/gi, "")
    .replace(/\b(subtitle indonesia|sub indo)\b/gi, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const qualityScore = (item: AggregatedScheduleItem): number => {
  let score = 0;
  if (item.poster && item.poster.trim()) score += 4;
  if (item.releaseTime && item.releaseTime.trim()) score += 2;
  if (item.episode !== null && item.episode !== undefined && String(item.episode).trim()) {
    score += 1;
  }
  if (item.type && item.type.trim()) score += 1;
  // Prefer streamable sources over download-only Lendrive when both carry posters.
  if (item.source !== "lendrive") score += 1;
  return score;
};

const mergeAndDedupe = (
  entries: AggregatedScheduleItem[],
): AggregatedScheduleItem[] => {
  const byTitle = new Map<string, AggregatedScheduleItem>();

  for (const entry of entries) {
    if (!entry.id) continue;
    const key = normalizeTitleKey(entry.title) || `${entry.source}:${entry.id}`;
    const existing = byTitle.get(key);

    if (!existing) {
      byTitle.set(key, entry);
      continue;
    }

    const incomingScore = qualityScore(entry);
    const existingScore = qualityScore(existing);

    if (incomingScore > existingScore) {
      // Keep the winner's id & source intact so the card link never 404s;
      // only backfill missing display metadata from the lower-priority duplicate.
      byTitle.set(key, {
        ...entry,
        poster: entry.poster || existing.poster,
        releaseTime: entry.releaseTime || existing.releaseTime,
        episode: entry.episode ?? existing.episode,
        type: entry.type || existing.type,
      });
    } else {
      byTitle.set(key, {
        ...existing,
        poster: existing.poster || entry.poster,
        releaseTime: existing.releaseTime || entry.releaseTime,
        episode: existing.episode ?? entry.episode,
        type: existing.type || entry.type,
      });
    }
  }

  return Array.from(byTitle.values()).sort((a, b) => {
    const aHasPoster = Boolean(a.poster && a.poster.trim());
    const bHasPoster = Boolean(b.poster && b.poster.trim());
    if (aHasPoster !== bHasPoster) return aHasPoster ? -1 : 1;

    const aMin = a.releaseTime ? minutesFromTime(a.releaseTime) : null;
    const bMin = b.releaseTime ? minutesFromTime(b.releaseTime) : null;
    if (aMin !== null && bMin !== null && aMin !== bMin) return aMin - bMin;
    if (aMin !== null && bMin === null) return -1;
    if (aMin === null && bMin !== null) return 1;

    return a.title.localeCompare(b.title);
  });
};

const buildScheduleHref = (
  source: Source,
  day: string,
  filter: "all" | Source,
): string => {
  const params = new URLSearchParams();
  params.set("source", source);
  params.set("day", day);
  if (filter !== "all") {
    params.set("filter", filter);
  }
  return `/schedule?${params.toString()}`;
};

export default async function SchedulePage({ searchParams }: PageProps) {
  const navSource = pickSource(getParam(searchParams?.source));
  const today = currentWibDay();
  const dayParam = getParam(searchParams?.day);
  const activeDay =
    dayParam && WEEK_DAYS.some((d) => d.id === dayParam) ? dayParam : today;

  const filterParam = getParam(searchParams?.filter);
  const activeFilter: "all" | Source = isValidSource(filterParam)
    ? filterParam
    : "all";

  // Fetch all source schedules + ongoing poster catalogs in parallel so items
  // lacking posters (e.g., Otakudesu schedule) are enriched automatically from
  // Lendrive, Nekokun, and Ongoing listings.
  const posterCatalogSources: Source[] = ["otakudesu", "nekokun", "lendrive"];

  const [settledSchedules, settledOngoing] = await Promise.all([
    Promise.allSettled(
      SOURCES.map(async (src) => ({
        requestedSource: src.id,
        result: await getSchedule(src.id, activeDay),
      })),
    ),
    Promise.allSettled(
      posterCatalogSources.map(async (src) => ({
        source: src,
        result: await getOngoing(src, 1),
      })),
    ),
  ]);

  const perSourceItems: Record<Source, AggregatedScheduleItem[]> = {
    otakudesu: [],
    nekokun: [],
    lendrive: [],
    kuramanime: [],
    oploverz: [],
  };
  const posterById = new Map<string, string>();
  const posterByTitle = new Map<string, string>();
  const failedSources: string[] = [];
  let firstErrorMessage: string | null = null;

  const indexPoster = (
    src: Source,
    id: string,
    title: string,
    poster: string | null | undefined,
  ) => {
    const clean = poster?.trim();
    if (!clean) return;
    if (id && !posterById.has(`${src}:${id}`)) {
      posterById.set(`${src}:${id}`, clean);
    }
    const titleKey = normalizeTitleKey(title);
    if (titleKey && !posterByTitle.has(titleKey)) {
      posterByTitle.set(titleKey, clean);
    }
  };

  for (const outcome of settledOngoing) {
    if (outcome.status !== "fulfilled") continue;
    const { source: src, result } = outcome.value;
    for (const item of result.data?.items ?? []) {
      indexPoster(src, item.id, item.title, item.poster);
    }
  }

  for (const outcome of settledSchedules) {
    if (outcome.status === "rejected") {
      firstErrorMessage ??= "Gagal memuat jadwal dari upstream.";
      continue;
    }

    const { requestedSource, result } = outcome.value;
    const data = result.data;

    if (!data) {
      failedSources.push(requestedSource);
      if (result.error && !firstErrorMessage) {
        firstErrorMessage = result.error;
      }
      continue;
    }

    // If the BFF failed over to another upstream, tag items with the actual
    // owning source so clicking a card routes to a valid anime ID.
    const actualSource: Source =
      data.meta?.fallbackUsed && isValidSource(data.meta.actualSource)
        ? data.meta.actualSource
        : requestedSource;

    // Index posters across all returned days (free — already in the payload).
    for (const day of data.days) {
      for (const item of day.animeList) {
        indexPoster(actualSource, item.id, item.title, item.poster);
      }
    }

    const dayBucket =
      data.days.find((d) => d.id === activeDay) ??
      data.days.find((d) => d.id === data.activeDay) ??
      null;

    const list = (dayBucket?.animeList ?? [])
      .filter((item) => Boolean(item.id))
      .map<AggregatedScheduleItem>((item) => ({
        ...item,
        source: actualSource,
      }));

    if (perSourceItems[actualSource].length === 0) {
      perSourceItems[actualSource] = list;
    }
  }

  const posterTitleEntries = Array.from(posterByTitle.entries());
  const resolvePoster = (item: AggregatedScheduleItem): string | null => {
    if (item.poster && item.poster.trim()) return item.poster;
    const exactId = posterById.get(`${item.source}:${item.id}`);
    if (exactId) return exactId;

    const key = normalizeTitleKey(item.title);
    if (!key) return null;
    const exactTitle = posterByTitle.get(key);
    if (exactTitle) return exactTitle;

    if (key.length >= 10) {
      for (const [knownKey, url] of posterTitleEntries) {
        if (
          knownKey.length >= 10 &&
          (knownKey.startsWith(`${key} `) || key.startsWith(`${knownKey} `))
        ) {
          return url;
        }
      }
    }
    return null;
  };

  for (const src of SOURCES) {
    perSourceItems[src.id] = perSourceItems[src.id].map((item) => ({
      ...item,
      poster: resolvePoster(item),
    }));
  }

  // Feed streamable poster-rich sources first, then lendrive & otakudesu, into
  // the score-based deduper.
  const allAggregated = mergeAndDedupe([
    ...perSourceItems.nekokun,
    ...perSourceItems.otakudesu,
    ...perSourceItems.kuramanime,
    ...perSourceItems.oploverz,
    ...perSourceItems.lendrive,
  ]);

  const displayedItems =
    activeFilter === "all"
      ? allAggregated
      : mergeAndDedupe(perSourceItems[activeFilter]);

  const activeDayLabel =
    WEEK_DAYS.find((d) => d.id === activeDay)?.label ?? activeDay;
  const allFailed = failedSources.length === SOURCES.length;

  return (
    <div className="page-shell space-y-10 pt-6 md:pt-8">
      {/* Schedule Source Filter Strip (Aggregated by default) */}
      <div className="border border-line bg-ink-2 px-4 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center border border-accent bg-accent text-ink">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="label-jp text-[11px] text-accent">全ソース統合</span>
                <span className="kicker text-muted">{SOURCES.length} API Digabung</span>
              </div>
              <h4 className="font-display text-lg uppercase tracking-poster text-paper leading-none mt-0.5">
                Filter Sumber Jadwal
              </h4>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildScheduleHref(navSource, activeDay, "all")}
              aria-current={activeFilter === "all" ? "page" : undefined}
              className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-150 ${
                activeFilter === "all"
                  ? "-translate-y-0.5 border-accent bg-accent text-ink shadow-sticker-paper"
                  : "border-line bg-ink text-muted hover:border-paper hover:text-paper"
              }`}
            >
              <span>Semua Sumber</span>
              <span
                className={`px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                  activeFilter === "all"
                    ? "bg-ink text-accent"
                    : "bg-ink-3 text-muted"
                }`}
              >
                {allAggregated.length}
              </span>
            </a>

            {SOURCES.map((src) => {
              const isActive = activeFilter === src.id;
              const count = perSourceItems[src.id].length;
              return (
                <a
                  key={src.id}
                  href={buildScheduleHref(navSource, activeDay, src.id)}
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
          title={`Jadwal Rilis — ${activeDayLabel}`}
          subtitle={
            activeFilter === "all"
              ? "Gabungan jadwal dari Nekokun, Otakudesu, Kuramanime, Oploverz & Lendrive dengan pengayaan poster otomatis"
              : `Menampilkan jadwal khusus dari sumber ${activeFilter} (zona waktu WIB)`
          }
          badge={activeFilter === "all" ? `${SOURCES.length} API` : activeFilter}
          jp="放送スケジュール"
          action={
            <div className="inline-flex items-center gap-2 border border-accent bg-ink px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-paper">
              <CalendarClock className="h-4 w-4 text-accent" />
              <span>Hari Ini: {WEEK_DAYS.find((d) => d.id === today)?.label ?? today}</span>
            </div>
          }
        />

        {/* Sharp 7-day calendar navigation strip */}
        <div className="grid grid-flow-col auto-cols-[minmax(108px,1fr)] gap-1.5 overflow-x-auto pb-1 md:grid-flow-row md:grid-cols-7">
          {WEEK_DAYS.map((day) => {
            const isActive = day.id === activeDay;
            const isToday = day.id === today;
            const kanji = DAY_KANJI[day.id] ?? "";
            return (
              <a
                key={day.id}
                href={buildScheduleHref(navSource, day.id, activeFilter)}
                aria-current={isActive ? "page" : undefined}
                className={`group flex min-h-[56px] items-center justify-between gap-2 border px-3.5 py-2.5 transition-all ${
                  isActive
                    ? "-translate-y-0.5 border-accent bg-accent text-ink shadow-sticker-paper"
                    : "border-line bg-ink-2 text-muted hover:border-paper hover:text-paper"
                }`}
              >
                <div className="flex items-center gap-2">
                  {kanji && (
                    <span
                      className={`label-jp text-lg leading-none ${
                        isActive ? "text-ink" : "text-accent"
                      }`}
                    >
                      {kanji}
                    </span>
                  )}
                  <span className="text-xs font-extrabold uppercase tracking-wider">
                    {day.label}
                  </span>
                </div>
                {isToday && (
                  <span
                    className={`h-2 w-2 shrink-0 ${
                      isActive ? "bg-ink" : "bg-accent"
                    }`}
                    title="Hari ini"
                  />
                )}
              </a>
            );
          })}
        </div>

        {failedSources.length > 0 && !allFailed && (
          <div className="panel border-dashed px-4 py-3 text-xs font-semibold text-muted">
            Sebagian sumber sedang tidak merespons ({failedSources.join(", ")}). Menampilkan jadwal dari sumber lain yang aktif.
          </div>
        )}

        {allFailed && displayedItems.length === 0 ? (
          <ErrorState
            message={firstErrorMessage ?? "Gagal memuat jadwal dari semua sumber."}
            action={
              <a
                href={buildScheduleHref(navSource, activeDay, activeFilter)}
                className="btn btn-primary"
              >
                Muat Ulang
              </a>
            }
          />
        ) : displayedItems.length === 0 ? (
          <div className="panel border-dashed p-12 text-center text-sm font-semibold text-muted">
            Tidak ada jadwal rilis untuk hari {activeDayLabel}
            {activeFilter === "all" ? "." : ` di sumber ${activeFilter}.`} Silakan pilih hari atau filter sumber lain di atas.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 2xl:grid-cols-6">
            {displayedItems.map((item) => (
              <AnimeCard
                key={`${item.source}-${item.id}`}
                anime={{
                  id: item.id,
                  title: item.title,
                  poster: item.poster,
                  episodes: item.episode,
                  latestReleaseDate: null,
                  releaseDay: null,
                  type: item.type ?? null,
                }}
                source={item.source}
                releaseTime={item.releaseTime}
                airStatus={airStatusFor(item, activeDay, today)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
