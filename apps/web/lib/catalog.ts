import { getOngoing, isValidSource, type Source } from "./api";
import { mergePlayableItems, type PlayableAnimeItem } from "./unified";

// Each provider has its own page size and may finish before the other.
export type CatalogPages = Partial<Record<"otakudesu" | "oploverz" | "lendrive", number>>;

export async function loadCatalog(pages: CatalogPages, fetchPage = getOngoing, ongoing = false) {
  const items: PlayableAnimeItem[] = [];
  const next: CatalogPages = {};
  const failures: Source[] = [];
  const batches = await Promise.all(
    (["otakudesu", "oploverz", "lendrive"] as const).map(async source => {
      const start = pages[source];
      if (!start || (source === "lendrive" && !ongoing)) return [];
      const size = source === "oploverz" ? 3 : 1;
      return Promise.all(Array.from({ length: size }, async (_, offset) => {
        const page = start + offset;
        return { source, page, result: await fetchPage(source, page, ongoing ? "ongoing" : undefined) };
      }));
    }),
  );
  for (const batch of batches) {
    for (const { source, page, result } of batch) {
      const data = result.data;
      // Stop at a gap. A retry must resume at the missing page.
      if (!data) {
        if (result.status !== 403 && result.status !== 404) {
          failures.push(source);
          next[source] = page;
        } else {
          delete next[source];
        }
        break;
      }
      delete next[source];
      if (!data.items.length || data.pagination.currentPage !== page) break;
      const actual = isValidSource(data.meta?.actualSource) ? data.meta.actualSource : source;
      for (const item of data.items) {
        if (ongoing && /^(movie|live action)$/i.test(item.type?.trim() ?? "")) continue;
        items.push({ ...item, source: actual });
      }
      if (!data.pagination.hasNextPage) break;
      const cursor = data.pagination.nextPage ?? page + 1;
      if (cursor <= page) break;
      next[source] = cursor;
      if (cursor !== page + 1) break;
    }
  }
  return { items: mergePlayableItems(items), next, retry: failures.length > 0 };
}
