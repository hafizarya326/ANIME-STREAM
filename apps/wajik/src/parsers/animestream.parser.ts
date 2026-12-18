import crypto from "node:crypto";
import { LRUCache } from "lru-cache";
import type { HTMLElement } from "node-html-parser";
import mainParser from "@parsers/main/main.parser.js";
import errorinCuy from "@helpers/errorinCuy.js";

const { Text, Attr } = mainParser;

// Server-side allowlisted mirror cache (populated strictly from parsed HTML
// <select class="mirror"> options — prevents arbitrary URL decoding/SSRF).
const mirrorUrlCache = new LRUCache<string, string>({
  max: 5000,
  ttl: 1000 * 60 * 60 * 6, // 6 hours
});

export function getCachedMirrorUrl(serverId: string): string {
  const url = mirrorUrlCache.get(serverId);
  if (!url) {
    throw errorinCuy(404);
  }
  return url;
}

function registerMirrorUrl(sourceName: string, url: string): string {
  const id = crypto
    .createHash("sha256")
    .update(`${sourceName}:${url}`)
    .digest("hex")
    .slice(0, 16);
  mirrorUrlCache.set(id, url);
  return id;
}

function getImgSrc(imgEl: HTMLElement | null | undefined): string {
  if (!imgEl) return "";
  const raw =
    imgEl.getAttribute("data-lazy-src") ||
    imgEl.getAttribute("data-src") ||
    imgEl.getAttribute("src") ||
    "";
  return raw.startsWith("data:") ? "" : raw.trim();
}

function extractSlugFromHref(href: string, marker?: string): string {
  if (!href) return "";
  try {
    const pathname = href.startsWith("http") ? new URL(href).pathname : href;
    if (marker && pathname.includes(marker)) {
      const part = pathname.split(marker)[1] ?? "";
      return part.split("/").filter(Boolean)[0] ?? "";
    }
    const segs = pathname.split("/").filter(Boolean);
    return segs[segs.length - 1] ?? "";
  } catch {
    return "";
  }
}

function decodeBase64IframeSrc(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const decoded = Buffer.from(trimmed, "base64").toString("utf8");
    const match = decoded.match(/<iframe[^>]+src=["']([^"']+)["']/i);
    const src = match?.[1]?.trim();
    if (src && /^https?:\/\//i.test(src)) {
      return src;
    }
    return null;
  } catch {
    return null;
  }
}

export interface AnimestreamCard {
  title: string;
  animeId: string;
  poster: string;
  type: string;
  episodes: string | null;
  status: string;
  href: string;
}

export interface AnimestreamGenre {
  genreId: string;
  title: string;
}

export interface AnimestreamScheduleCard {
  title: string;
  slug: string;
  poster: string;
  status: string;
  episode: string;
  day: string;
  href: string;
}

export interface AnimestreamScheduleDay {
  day: string;
  animeList: AnimestreamScheduleCard[];
}

export interface AnimestreamEpisodeSummary {
  episodeId: string;
  episodeNumber: string;
  title: string;
  releaseDate: string;
  href: string;
}

export interface AnimestreamAnimeDetails {
  title: string;
  animeId: string;
  japanese: string;
  poster: string;
  status: string;
  studios: string;
  duration: string;
  aired: string;
  season: string;
  type: string;
  score: string;
  synopsis: ISynopsis;
  genreList: AnimestreamGenre[];
  episodeList: AnimestreamEpisodeSummary[];
}

export interface AnimestreamEpisodeDetails {
  title: string;
  episodeId: string;
  animeId: string;
  defaultStreamingUrl: string | null;
  server: { qualityList: IQuality[] };
  download: IFormat[];
  hasPrevEpisode: boolean;
  prevEpisode: { episodeId: string; title: string } | null;
  hasNextEpisode: boolean;
  nextEpisode: { episodeId: string; title: string } | null;
}

export const animestreamParser = {
  parseCards(document: HTMLElement): AnimestreamCard[] {
    const elems = document.querySelectorAll(".listupd article.bs");
    const cards: AnimestreamCard[] = [];
    const seen = new Set<string>();

    for (const el of elems) {
      const linkEl = el.querySelector("a.tip") ?? el.querySelector("a");
      const href = Attr(linkEl, "href");
      const slug = extractSlugFromHref(href, "/anime/");
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      const h2Title = Text(el.querySelector("h2"));
      const ttTitle = Text(el.querySelector(".tt"));
      const title = h2Title || ttTitle || Attr(linkEl, "title") || slug;
      const poster = getImgSrc(el.querySelector(".limit img") ?? el.querySelector("img"));
      const type = Text(el.querySelector(".typez"));
      const epx = Text(el.querySelector(".epx"));
      const statusEl = Text(el.querySelector(".status"));

      const epMatch = epx.match(/\d+/);
      cards.push({
        title,
        animeId: slug,
        poster,
        type,
        episodes: epMatch ? epMatch[0] : null,
        status: statusEl || epx,
        href,
      });
    }

    return cards;
  },

  parsePagination(document: HTMLElement, currentPage: number): IPagination {
    const hpageLinks = document.querySelectorAll(".hpage a");
    const hasNextFromHpage = hpageLinks.some((a) => {
      const cls = a.getAttribute("class") ?? "";
      const txt = Text(a).toLowerCase();
      return cls.includes("r") || txt.includes("next") || txt.includes("selanjutnya");
    });
    const hasPrevFromHpage = hpageLinks.some((a) => {
      const cls = a.getAttribute("class") ?? "";
      const txt = Text(a).toLowerCase();
      return cls.includes("l") || txt.includes("prev") || txt.includes("sebelumnya");
    });

    const pagNext = document.querySelector(".pagination a.next");
    const pagPrev = document.querySelector(".pagination a.prev");
    const pageNums = document
      .querySelectorAll(".pagination .page-numbers")
      .map((el) => Number(Text(el)))
      .filter((n) => Number.isFinite(n) && n > 0);

    const hasNextPage = hasNextFromHpage || Boolean(pagNext);
    const hasPrevPage = currentPage > 1 && (hasPrevFromHpage || Boolean(pagPrev) || true);
    const totalPages = pageNums.length > 0 ? Math.max(...pageNums) : null;

    return {
      currentPage,
      prevPage: hasPrevPage ? currentPage - 1 : null,
      hasPrevPage,
      nextPage: hasNextPage ? currentPage + 1 : null,
      hasNextPage,
      totalPages,
    };
  },

  parseGenres(document: HTMLElement): AnimestreamGenre[] {
    const inputs = document.querySelectorAll(".filter input[name='genre[]']");
    const seen = new Set<string>();
    const genres: AnimestreamGenre[] = [];

    for (const input of inputs) {
      const genreId = (input.getAttribute("value") ?? "").trim();
      if (!genreId || seen.has(genreId)) continue;
      seen.add(genreId);
      const label = Text(input.parentNode?.querySelector("label")) || genreId;
      genres.push({ genreId, title: label });
    }

    return genres;
  },

  parseSchedule(document: HTMLElement): { scheduleList: AnimestreamScheduleDay[] } {
    const dayElems = document.querySelectorAll(".schedulepage");
    const scheduleList: AnimestreamScheduleDay[] = dayElems.map((dayEl) => {
      const day =
        Text(dayEl.querySelector(".releases h3 span")) ||
        Text(dayEl.querySelector(".releases h3")) ||
        "";
      const cards = dayEl.querySelectorAll(".listupd .bs");
      const animeList: AnimestreamScheduleCard[] = cards
        .map((cardEl) => {
          const href = Attr(cardEl.querySelector("a"), "href");
          const slug = extractSlugFromHref(href, "/anime/");
          const title = Text(cardEl.querySelector(".tt")) || Text(cardEl.querySelector("h2"));
          const poster = getImgSrc(cardEl.querySelector(".limit img") ?? cardEl.querySelector("img"));
          const status = Text(cardEl.querySelector(".epx"));
          const episode = Text(cardEl.querySelector(".sb"));
          return {
            title,
            slug,
            poster,
            status,
            episode,
            day,
            href,
          };
        })
        .filter((item) => Boolean(item.slug));

      return { day, animeList };
    });

    return { scheduleList };
  },

  parseAnimeDetails(document: HTMLElement, animeId: string): AnimestreamAnimeDetails {
    const title = Text(document.querySelector("h1.entry-title"));
    if (!title) {
      throw errorinCuy(404);
    }

    const speElems = document.querySelectorAll(".spe span");
    const getInfo = (labels: string[]): string => {
      const span = speElems.find((el) => {
        const bText = Text(el.querySelector("b")).toLowerCase();
        return labels.some((label) => bText.includes(label.toLowerCase()));
      });
      if (!span) return "";
      const bText = Text(span.querySelector("b"));
      return Text(span).replace(bText, "").replace(/^:/, "").trim();
    };

    const poster = getImgSrc(
      document.querySelector(".thumbook .thumb img") ??
        document.querySelector(".thumb img"),
    );
    const ratingRaw = Text(document.querySelector(".rating strong"));
    const score = ratingRaw.replace(/^Rating\s*/i, "").trim();

    const paragraphList = document
      .querySelectorAll(".entry-content p")
      .map((p) => Text(p))
      .filter(Boolean);

    const genreList: AnimestreamGenre[] = document
      .querySelectorAll(".genxed a")
      .map((a) => {
        const href = Attr(a, "href");
        const genreId = extractSlugFromHref(href, "/genres/") || Text(a).toLowerCase();
        return { genreId, title: Text(a) };
      })
      .filter((g) => Boolean(g.title));

    const episodeList: AnimestreamEpisodeSummary[] = document
      .querySelectorAll(".eplister ul li")
      .map((li) => {
        const link = li.querySelector("a");
        const href = Attr(link, "href");
        const epSlug = extractSlugFromHref(href);
        return {
          episodeId: epSlug,
          episodeNumber: Text(li.querySelector(".epl-num")),
          title: Text(li.querySelector(".epl-title")),
          releaseDate: Text(li.querySelector(".epl-date")),
          href,
        };
      })
      .filter((ep) => Boolean(ep.episodeId));

    return {
      title,
      animeId,
      japanese: Text(document.querySelector(".alter")),
      poster,
      status: getInfo(["Status"]),
      studios: getInfo(["Studio"]),
      duration: getInfo(["Durasi", "Duration"]),
      aired: getInfo(["Dirilis", "Released"]),
      season: getInfo(["Season"]),
      type: getInfo(["Tipe", "Type"]),
      score,
      synopsis: { paragraphList },
      genreList,
      episodeList,
    };
  },

  parseEpisodeDetails(
    document: HTMLElement,
    episodeId: string,
    sourceName: string,
  ): AnimestreamEpisodeDetails {
    const title = Text(document.querySelector("h1.entry-title"));
    if (!title) {
      throw errorinCuy(404);
    }

    const iframeEl =
      document.querySelector("#embed_holder iframe") ??
      document.querySelector(".player-embed iframe");
    const rawIframeSrc =
      iframeEl?.getAttribute("src")?.trim() ||
      iframeEl?.getAttribute("data-src")?.trim() ||
      "";
    const initialStreamUrl = /^https?:\/\//i.test(rawIframeSrc) ? rawIframeSrc : null;

    // Parse all base64 mirror options from <select class="mirror">
    const serverList: IServer[] = [];
    let firstMirrorUrl: string | null = null;
    const seenUrls = new Set<string>();

    for (const opt of document.querySelectorAll("select.mirror option")) {
      const value = opt.getAttribute("value") ?? "";
      const label = Text(opt);
      const embedUrl = decodeBase64IframeSrc(value);
      if (!embedUrl || seenUrls.has(embedUrl)) continue;
      seenUrls.add(embedUrl);

      if (!firstMirrorUrl) firstMirrorUrl = embedUrl;
      const serverId = registerMirrorUrl(sourceName, embedUrl);
      serverList.push({
        serverId,
        title: label || `Mirror ${serverList.length + 1}`,
      });
    }

    const defaultStreamingUrl = initialStreamUrl ?? firstMirrorUrl;
    const server: { qualityList: IQuality[] } = {
      qualityList:
        serverList.length > 0
          ? [{ title: "Mirror Stream", serverList }]
          : [],
    };

    // Navigation links (Prev, All Episodes -> animeId, Next)
    let prevEpisode: { episodeId: string; title: string } | null = null;
    let nextEpisode: { episodeId: string; title: string } | null = null;
    let animeId = "";

    for (const a of document.querySelectorAll(".naveps a")) {
      const href = Attr(a, "href");
      const text = Text(a).toLowerCase();
      if (!href) continue;

      if (href.includes("/anime/")) {
        animeId = extractSlugFromHref(href, "/anime/");
      } else if (text.includes("prev") || text.includes("sebelum")) {
        const slug = extractSlugFromHref(href);
        if (slug) prevEpisode = { episodeId: slug, title: Text(a) };
      } else if (text.includes("next") || text.includes("selanjut") || text.includes("berikut")) {
        const slug = extractSlugFromHref(href);
        if (slug) nextEpisode = { episodeId: slug, title: Text(a) };
      }
    }

    if (!animeId) {
      const seriesLink = document.querySelector("a[href*='/anime/']");
      if (seriesLink) {
        animeId = extractSlugFromHref(Attr(seriesLink, "href"), "/anime/");
      }
    }

    // Download sections (.soraddlx works on both Nekokun and Lendrive)
    const download: IFormat[] = document
      .querySelectorAll(".soraddlx")
      .map((section) => {
        const formatTitle =
          Text(section.querySelector(".sorattlx h3")) ||
          Text(section.querySelector(".sorattlx")) ||
          "Download";
        const qualityList: IQuality[] = section
          .querySelectorAll(".soraurlx")
          .map((qEl) => {
            const qTitle = Text(qEl.querySelector("strong")) || "Download";
            const urlList: IUrl[] = qEl
              .querySelectorAll("a")
              .map((a) => ({
                title: Text(a) || "Mirror",
                url: Attr(a, "href"),
              }))
              .filter((u) => /^https?:\/\//i.test(u.url));
            return { title: qTitle, urlList };
          })
          .filter((q) => (q.urlList?.length ?? 0) > 0);

        return { title: formatTitle, qualityList };
      })
      .filter((f) => f.qualityList.length > 0);

    return {
      title,
      episodeId,
      animeId,
      defaultStreamingUrl,
      server,
      download,
      hasPrevEpisode: prevEpisode !== null,
      prevEpisode,
      hasNextEpisode: nextEpisode !== null,
      nextEpisode,
    };
  },
};
