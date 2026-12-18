import type { AnimeItem, Source } from "./api";

/**
 * Only sources verified to have playable streaming episodes from ep 1 to end:
 * - otakudesu: direct MP4 (cdn.odcloud.net / googlevideo) + working embed mirrors
 * - oploverz: blogger/upbolt embeds and downloads
 *
 * Offline/broken/download-only sources (nekokun, kuramanime, lendrive) are
 * never surfaced as unwatchable links in the catalog. kuramanime & lendrive
 * are queried silently only to enrich missing posters and WIB air times on /schedule.
 */
export const PLAYABLE_SOURCES: Source[] = ["otakudesu", "oploverz"];
export const ENRICHMENT_SOURCES: Source[] = ["lendrive", "kuramanime"];

export const SOURCE_PRIORITY: Record<Source, number> = {
  otakudesu: 100,
  oploverz: 60,
  nekokun: 0,
  kuramanime: 0,
  lendrive: 0,
};

export interface PlayableAnimeItem extends AnimeItem {
  source: Source;
}

export const normalizeTitleKey = (title: string): string =>
  title
    .toLowerCase()
    // Completed series often include an episode range in the catalog title.
    .replace(/\(\s*(?:episode|ep\.?)\s*\d+\s*[-\u2013\u2014]\s*\d+\s*\)/g, " ")
    .replace(/\((uncen|dual subs|sub indo|subtitle indonesia)\)/gi, "")
    .replace(/\b(subtitle indonesia|sub indo)\b/gi, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bs\s*0*(\d+)\b/g, "season $1")
    // Known alternate catalog titles. Keep season and part suffixes intact.
    .replace(/^blue box(?= |$)/, "ao no hako")
    .replace(/^overgeared(?= |$)/, "tempal item no chikara")
    .replace(/^the laid off cheat granting mage enjoys a second lease on life( chii fuyo)?(?= |$)/, "chii fuyo");

export const mergePlayableItems = <T extends AnimeItem & { source: Source }>(
  entries: T[],
): T[] => {
  const byTitle = new Map<string, T>();

  const seenIds = new Set<string>();
  for (const entry of entries) {
    const identity = entry.source + ":" + entry.id;
    if (!entry.id || seenIds.has(identity)) continue;
    seenIds.add(identity);
    const key = normalizeTitleKey(entry.title) || `${entry.source}:${entry.id}`;
    const existing = byTitle.get(key);

    if (!existing) {
      byTitle.set(key, entry);
      continue;
    }

    const incomingRank =
      SOURCE_PRIORITY[entry.source] + (entry.poster ? 8 : 0);
    const existingRank =
      SOURCE_PRIORITY[existing.source] + (existing.poster ? 8 : 0);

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

  return Array.from(byTitle.values());
};
