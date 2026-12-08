import Link from "next/link";
import { AnimeCard } from "../../components/AnimeCard";
import { ErrorState } from "../../components/ErrorState";
import { SafeImage } from "../../components/SafeImage";
import { SectionHeader } from "../../components/SectionHeader";
import {
  DEFAULT_SOURCE,
  WEEK_DAYS,
  currentWibDay,
  getOngoing,
  getSchedule,
  isValidSource,
  type ScheduleItem,
  type Source,
} from "../../lib/api";
import {
  ENRICHMENT_SOURCES,
  PLAYABLE_SOURCES,
  SOURCE_PRIORITY,
  normalizeTitleKey,
} from "../../lib/unified";

interface PageProps {
  searchParams?: Record<string, string | string[]>;
}

interface PlayableScheduleItem extends ScheduleItem {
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

const DAY_KANJI: Record<string, string> = {
  monday: "月",
  tuesday: "火",
  wednesday: "水",
  thursday: "木",
  friday: "金",
  saturday: "土",
  sunday: "日",
};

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

const formatClock = (releaseTime: string): string => {
  const match = releaseTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return releaseTime;
  const hh = match[1].padStart(2, "0");
  return `${hh}:${match[2]} WIB`;
};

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

const qualityScore = (item: PlayableScheduleItem): number => {
  let score = SOURCE_PRIORITY[item.source];
  if (item.poster && item.poster.trim()) score += 12;
  if (item.releaseTime && item.releaseTime.trim()) score += 6;
  if (item.episode !== null && item.episode !== undefined && String(item.episode).trim()) {
    score += 2;
  }
  return score;
};

const mergePlayableSchedule = (
  entries: PlayableScheduleItem[],
): PlayableScheduleItem[] => {
  const byTitle = new Map<string, PlayableScheduleItem>();

  for (const entry of entries) {
    if (!entry.id) continue;
    const key = normalizeTitleKey(entry.title) || `${entry.source}:${entry.id}`;
    const existing = byTitle.get(key);

    if (!existing) {
      byTitle.set(key, entry);
      continue;
    }

    if (qualityScore(entry) > qualityScore(existing)) {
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
    const aMin = a.releaseTime ? minutesFromTime(a.releaseTime) : null;
    const bMin = b.releaseTime ? minutesFromTime(b.releaseTime) : null;
    if (aMin !== null && bMin !== null && aMin !== bMin) return aMin - bMin;
    if (aMin !== null && bMin === null) return -1;
    if (aMin === null && bMin !== null) return 1;
    return a.title.localeCompare(b.title);
  });
};

export default async function SchedulePage({ searchParams }: PageProps) {
  const today = currentWibDay();
  const dayParam = getParam(searchParams?.day);
  const activeDay =
    dayParam && WEEK_DAYS.some((d) => d.id === dayParam) ? dayParam : today;

  // Query playable schedules (otakudesu + oploverz) plus silent enrichers
  // (lendrive + kuramanime + otakudesu ongoing) to backfill missing posters
  // and WIB air times without exposing broken/download-only links.
  const allScheduleSources: Source[] = [...PLAYABLE_SOURCES, ...ENRICHMENT_SOURCES];

  const [settledSchedules, ongoingPage1, ongoingPage2] = await Promise.all([
    Promise.allSettled(
      allScheduleSources.map(async (src) => ({
        requestedSource: src,
        result: await getSchedule(src, activeDay),
      })),
    ),
    getOngoing(DEFAULT_SOURCE, 1),
    getOngoing(DEFAULT_SOURCE, 2),
  ]);

  const playableEntries: PlayableScheduleItem[] = [];
  const posterById = new Map<string, string>();
  const posterByTitle = new Map<string, string>();
  const timeByTitle = new Map<string, string>();
  const failedPlayable: string[] = [];
  let firstErrorMessage: string | null = null;

  const indexMetadata = (
    src: Source,
    id: string,
    title: string,
    poster: string | null | undefined,
    releaseTime: string | null | undefined,
  ) => {
    const cleanPoster = poster?.trim();
    if (cleanPoster) {
      if (id && !posterById.has(`${src}:${id}`)) {
        posterById.set(`${src}:${id}`, cleanPoster);
      }
      const titleKey = normalizeTitleKey(title);
      if (titleKey && !posterByTitle.has(titleKey)) {
        posterByTitle.set(titleKey, cleanPoster);
      }
    }
    const cleanTime = releaseTime?.trim();
    if (cleanTime && minutesFromTime(cleanTime) !== null) {
      const titleKey = normalizeTitleKey(title);
      if (titleKey && !timeByTitle.has(titleKey)) {
        timeByTitle.set(titleKey, cleanTime);
      }
    }
  };

  for (const item of [...(ongoingPage1.data?.items ?? []), ...(ongoingPage2.data?.items ?? [])]) {
    indexMetadata(DEFAULT_SOURCE, item.id, item.title, item.poster, null);
  }

  for (const outcome of settledSchedules) {
    if (outcome.status === "rejected") {
      firstErrorMessage ??= "Gagal memuat jadwal tayang.";
      continue;
    }

    const { requestedSource, result } = outcome.value;
    const isPlayableRequested = PLAYABLE_SOURCES.includes(requestedSource);
    const data = result.data;

    if (!data) {
      if (isPlayableRequested) {
        failedPlayable.push(requestedSource);
        if (result.error && !firstErrorMessage) firstErrorMessage = result.error;
      }
      continue;
    }

    const actualSource: Source =
      data.meta?.fallbackUsed && isValidSource(data.meta.actualSource)
        ? data.meta.actualSource
        : requestedSource;

    for (const day of data.days) {
      for (const item of day.animeList) {
        indexMetadata(
          actualSource,
          item.id,
          item.title,
          item.poster,
          day.id === activeDay ? item.releaseTime : null,
        );
      }
    }

    if (!PLAYABLE_SOURCES.includes(actualSource)) {
      continue;
    }

    const dayBucket =
      data.days.find((d) => d.id === activeDay) ??
      data.days.find((d) => d.id === data.activeDay) ??
      null;

    for (const item of dayBucket?.animeList ?? []) {
      if (!item.id) continue;
      playableEntries.push({
        ...item,
        source: actualSource,
      });
    }
  }

  const posterTitleEntries = Array.from(posterByTitle.entries());
  const resolvePoster = (item: PlayableScheduleItem): string | null => {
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

  const resolveTime = (item: PlayableScheduleItem): string | null => {
    if (item.releaseTime && minutesFromTime(item.releaseTime) !== null) {
      return item.releaseTime;
    }
    const key = normalizeTitleKey(item.title);
    return key ? timeByTitle.get(key) ?? null : null;
  };

  const enriched = playableEntries.map((item) => ({
    ...item,
    poster: resolvePoster(item),
    releaseTime: resolveTime(item),
  }));

  const scheduleItems = mergePlayableSchedule(enriched);
  const timedItems = scheduleItems.filter(
    (item) => item.releaseTime && minutesFromTime(item.releaseTime) !== null,
  );
  const untimedItems = scheduleItems.filter(
    (item) => !item.releaseTime || minutesFromTime(item.releaseTime) === null,
  );

  const activeDayLabel =
    WEEK_DAYS.find((d) => d.id === activeDay)?.label ?? activeDay;
  const todayLabel = WEEK_DAYS.find((d) => d.id === today)?.label ?? today;
  const allFailed = failedPlayable.length === PLAYABLE_SOURCES.length;

  return (
    <div className="shell space-y-10 pb-8 pt-6 md:pt-8">
      <section>
        <SectionHeader
          title={`Jadwal tayang ${activeDayLabel}`}
          jp="番組表"
          subtitle="Daftar anime yang tayang dan siap diputar langsung dalam zona waktu WIB."
          action={
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted">
                Hari ini: {todayLabel}
              </span>
              {activeDay !== today && (
                <Link href={`/schedule?day=${today}`} className="btn btn-sm btn-ghost">
                  Ke hari ini
                </Link>
              )}
            </div>
          }
        />

        {/* Seven-day Japanese broadcast booklet strip */}
        <nav aria-label="Pilih hari tayang" className="schedule-days mt-6">
          {WEEK_DAYS.map((day) => {
            const isActive = day.id === activeDay;
            const isToday = day.id === today;
            const kanji = DAY_KANJI[day.id] ?? "";
            return (
              <Link
                key={day.id}
                href={`/schedule?day=${day.id}`}
                aria-current={isActive ? "page" : undefined}
                title={isToday ? "Hari ini" : undefined}
              >
                <span className="day-mark" aria-hidden="true">
                  {kanji}
                </span>
                <span className="text-xs font-medium">{day.label}</span>
                {isToday && <span className="visually-hidden">Hari ini</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 space-y-12">
          {allFailed && scheduleItems.length === 0 ? (
            <ErrorState
              message={firstErrorMessage ?? "Gagal memuat jadwal tayang."}
              action={
                <a href={`/schedule?day=${activeDay}`} className="btn btn-primary">
                  Muat ulang
                </a>
              }
            />
          ) : scheduleItems.length === 0 ? (
            <p className="empty-state">
              Belum ada jadwal rilis untuk hari {activeDayLabel}. Pilih hari lain pada tab di
              atas.
            </p>
          ) : (
            <>
              {timedItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                    <h3 className="text-ink">Slot jam tayang WIB</h3>
                    <span className="text-xs text-muted tabular-nums">
                      {timedItems.length} judul terjadwal
                    </span>
                  </div>

                  <div className="index-list">
                    {timedItems.map((item) => {
                      const status = airStatusFor(item, activeDay, today);
                      const href = `/anime/${encodeURIComponent(item.id)}?source=${item.source}`;
                      return (
                        <Link
                          key={`time-${item.source}-${item.id}`}
                          href={href}
                          className="group flex flex-wrap items-center gap-4 border-b border-line py-3.5 transition-colors hover:bg-paper-2 sm:flex-nowrap sm:px-3"
                        >
                          <div className="w-24 shrink-0">
                            <span className="font-display text-lg tabular-nums text-ink">
                              {formatClock(item.releaseTime!)}
                            </span>
                            {status && (
                              <span
                                className={`mt-0.5 block text-xs font-medium ${
                                  status === "released"
                                    ? "text-signal"
                                    : "text-accent-text"
                                }`}
                              >
                                {status === "released" ? "Sudah tayang" : "Akan tayang"}
                              </span>
                            )}
                          </div>

                          <div className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden border border-frame bg-paper-3 transition-colors group-hover:border-accent">
                            <SafeImage
                              src={item.poster}
                              alt={`Poster ${item.title}`}
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="line-clamp-2 text-sm font-medium text-ink sm:text-base">
                              {item.title}
                            </p>
                            <div className="flex flex-wrap gap-x-3 text-xs text-muted tabular-nums">
                              <span>
                                {item.episode ? `Episode ${item.episode}` : "Episode baru"}
                              </span>
                              {item.type && <span>{item.type}</span>}
                            </div>
                          </div>

                          <span className="hidden text-xs font-medium text-muted group-hover:text-ink sm:inline">
                            Tonton
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {untimedItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                    <h3 className="text-ink">
                      {timedItems.length > 0
                        ? "Tayang hari ini (tanpa jam rinci)"
                        : `Daftar rilis hari ${activeDayLabel}`}
                    </h3>
                    <span className="text-xs text-muted tabular-nums">
                      {untimedItems.length} judul
                    </span>
                  </div>

                  <div className="poster-grid">
                    {untimedItems.map((item) => (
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
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
