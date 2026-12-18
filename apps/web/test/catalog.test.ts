import assert from "node:assert/strict";
import test from "node:test";
import { loadCatalog } from "../lib/catalog";
import type { getOngoing } from "../lib/api";

const success = (page: number, title: string, more = true) => ({
  data: {
    items: [{ id: title, title, poster: null, releaseDay: null, episodes: null, latestReleaseDate: null }],
    pagination: { currentPage: page, nextPage: more ? page + 1 : null, hasNextPage: more, totalPages: null },
  },
});

test("Oploverz continues independently when Otakudesu is forbidden", async () => {
  const fetchPage: typeof getOngoing = async (source, page = 1) =>
    source === "otakudesu" ? { data: null, status: 403 } : success(page, "Anime " + page, page < 5);
  const first = await loadCatalog({ otakudesu: 1, oploverz: 1 }, fetchPage);
  assert.deepEqual(first.next, { oploverz: 4 });
  assert.equal(first.items.length, 3);
  assert.ok(first.items.every(item => item.source === "oploverz"));
  const last = await loadCatalog(first.next, fetchPage);
  assert.deepEqual(last.items.map(item => item.title), ["Anime 4", "Anime 5"]);
  assert.deepEqual(last.next, {});
});

test("merge duplicate titles and resume a failed middle page without skipping", async () => {
  const result = await loadCatalog({ otakudesu: 1, oploverz: 1 }, async (_, page = 1) =>
    page === 2 ? { data: null, status: 502 } : success(page, "Series " + page));
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].source, "otakudesu");
  assert.equal(result.retry, true);
  assert.deepEqual(result.next, { otakudesu: 2, oploverz: 2 });
});

test("ongoing keeps the streaming source, skips movies and continues Lendrive", async () => {
  const result = await loadCatalog({ otakudesu: 1, oploverz: 1, lendrive: 1 }, async (source, page = 1, status) => {
    assert.equal(status, "ongoing");
    if (source === "otakudesu") return { data: null, status: 403 };
    const response = success(page, "Anime S2", source === "lendrive");
    if (source !== "lendrive") return response;
    const item = response.data.items[0];
    return { data: { ...response.data, items: [
      item,
      { ...item, id: "more", title: "Another series", type: "TV" },
      { ...item, id: "movie", title: "Movie", type: "Movie" },
      { ...item, id: "live", title: "Adaptation", type: "Live Action" },
    ] } };
  }, true);
  assert.deepEqual(result.items.map(item => item.source), ["oploverz", "lendrive"]);
  assert.deepEqual(result.next, { lendrive: 2 });
});
