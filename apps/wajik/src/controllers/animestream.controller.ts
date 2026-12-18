import type { NextFunction, Request, Response } from "express";
import { parse, type HTMLElement } from "node-html-parser";
import setPayload from "@helpers/setPayload.js";
import errorinCuy from "@helpers/errorinCuy.js";
import { userAgent } from "@helpers/getHTML.js";
import {
  animestreamParser,
  getCachedMirrorUrl,
} from "@parsers/animestream.parser.js";

const ORDER_MAP: Record<string, string> = {
  updated: "update",
  update: "update",
  latest: "latest",
  popular: "popular",
  most_viewed: "popular",
  "a-z": "title",
  "z-a": "titlereverse",
  oldest: "latest",
};

async function fetchDocument(baseUrl: string, pathname: string): Promise<HTMLElement> {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, {
    headers: {
      "User-Agent": userAgent,
      Accept: "text/html,application/xhtml+xml",
      Referer: `${baseUrl}/`,
    },
    redirect: "follow",
  });

  if (!response.ok) {
    throw errorinCuy(response.status > 399 ? response.status : 404);
  }

  const html = await response.text();
  if (!html.trim()) {
    throw errorinCuy(404);
  }

  return parse(html, { parseNoneClosedTags: true });
}

function parsePageParam(raw: unknown): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

export function createAnimestreamController(options: {
  sourceName: string;
  baseUrl: string;
}) {
  const { sourceName, baseUrl } = options;

  return {
    getRoot(_req: Request, res: Response) {
      const routes: IRouteData[] = [
        { method: "GET", path: `/${sourceName}/ongoing`, description: "Ongoing anime", pathParams: [], queryParams: [{ key: "page", value: "number", defaultValue: "1", required: false }] },
        { method: "GET", path: `/${sourceName}/completed`, description: "Completed anime", pathParams: [], queryParams: [{ key: "page", value: "number", defaultValue: "1", required: false }] },
        { method: "GET", path: `/${sourceName}/anime`, description: "Filter anime directory", pathParams: [], queryParams: [] },
        { method: "GET", path: `/${sourceName}/search`, description: "Search anime", pathParams: [], queryParams: [{ key: "q", value: "string", defaultValue: null, required: true }] },
        { method: "GET", path: `/${sourceName}/schedule`, description: "Weekly schedule", pathParams: [], queryParams: [] },
        { method: "GET", path: `/${sourceName}/genre`, description: "Genre list", pathParams: [], queryParams: [] },
        { method: "GET", path: `/${sourceName}/genre/:genreId`, description: "Anime by genre", pathParams: [{ key: "genreId", value: "string", defaultValue: null, required: true }], queryParams: [] },
        { method: "GET", path: `/${sourceName}/anime/:animeId`, description: "Anime detail", pathParams: [{ key: "animeId", value: "string", defaultValue: null, required: true }], queryParams: [] },
        { method: "GET", path: `/${sourceName}/episode/:episodeId`, description: "Episode detail", pathParams: [{ key: "episodeId", value: "string", defaultValue: null, required: true }], queryParams: [] },
        { method: "GET", path: `/${sourceName}/server/:serverId`, description: "Resolved mirror URL", pathParams: [{ key: "serverId", value: "string", defaultValue: null, required: true }], queryParams: [] },
      ];
      res.json(setPayload(res, { data: { routes } }));
    },

    async getOngoingAnimes(req: Request, res: Response, next: NextFunction) {
      try {
        const page = parsePageParam(req.query["page"]);
        const doc = await fetchDocument(
          baseUrl,
          `/anime/?status=ongoing&order=update&page=${page}`,
        );
        const animeList = animestreamParser.parseCards(doc);
        const pagination = animestreamParser.parsePagination(doc, page);
        res.json(setPayload(res, { data: { animeList }, pagination }));
      } catch (error) {
        next(error);
      }
    },

    async getCompletedAnimes(req: Request, res: Response, next: NextFunction) {
      try {
        const page = parsePageParam(req.query["page"]);
        const doc = await fetchDocument(
          baseUrl,
          `/anime/?status=completed&order=update&page=${page}`,
        );
        const animeList = animestreamParser.parseCards(doc);
        const pagination = animestreamParser.parsePagination(doc, page);
        res.json(setPayload(res, { data: { animeList }, pagination }));
      } catch (error) {
        next(error);
      }
    },

    async getAnimeDirectory(req: Request, res: Response, next: NextFunction) {
      try {
        const page = parsePageParam(req.query["page"]);
        const status = typeof req.query["status"] === "string" ? req.query["status"].trim() : "";
        const sortRaw = typeof req.query["sort"] === "string" ? req.query["sort"].trim() : "";
        const q = typeof req.query["q"] === "string" ? req.query["q"].trim() : "";

        if (q && !status && !sortRaw) {
          const searchPath =
            page > 1
              ? `/page/${page}/?s=${encodeURIComponent(q)}`
              : `/?s=${encodeURIComponent(q)}`;
          const doc = await fetchDocument(baseUrl, searchPath);
          const animeList = animestreamParser.parseCards(doc);
          const pagination = animestreamParser.parsePagination(doc, page);
          res.json(setPayload(res, { data: { animeList }, pagination }));
          return;
        }

        const params = new URLSearchParams();
        params.set("page", String(page));
        if (status === "ongoing" || status === "completed" || status === "upcoming") {
          params.set("status", status);
        } else if (status === "movie") {
          params.set("type", "Movie");
        }
        const order = ORDER_MAP[sortRaw] ?? "update";
        params.set("order", order);

        const doc = await fetchDocument(baseUrl, `/anime/?${params.toString()}`);
        const animeList = animestreamParser.parseCards(doc);
        const pagination = animestreamParser.parsePagination(doc, page);
        res.json(setPayload(res, { data: { animeList }, pagination }));
      } catch (error) {
        next(error);
      }
    },

    async getSearchedAnimes(req: Request, res: Response, next: NextFunction) {
      try {
        const q = typeof req.query["q"] === "string" ? req.query["q"].trim() : "";
        if (!q) {
          throw errorinCuy(400);
        }
        const page = parsePageParam(req.query["page"]);
        const searchPath =
          page > 1
            ? `/page/${page}/?s=${encodeURIComponent(q)}`
            : `/?s=${encodeURIComponent(q)}`;
        const doc = await fetchDocument(baseUrl, searchPath);
        const animeList = animestreamParser.parseCards(doc);
        const pagination = animestreamParser.parsePagination(doc, page);
        res.json(setPayload(res, { data: { animeList }, pagination }));
      } catch (error) {
        next(error);
      }
    },

    async getSchedule(_req: Request, res: Response, next: NextFunction) {
      try {
        const doc = await fetchDocument(baseUrl, "/schedule/");
        const schedule = animestreamParser.parseSchedule(doc);
        res.json(setPayload(res, { data: schedule }));
      } catch (error) {
        next(error);
      }
    },

    async getAllGenres(_req: Request, res: Response, next: NextFunction) {
      try {
        const doc = await fetchDocument(baseUrl, "/anime/");
        const genreList = animestreamParser.parseGenres(doc);
        res.json(setPayload(res, { data: { genreList } }));
      } catch (error) {
        next(error);
      }
    },

    async getAnimesByGenre(req: Request, res: Response, next: NextFunction) {
      try {
        const genreId = req.params["genreId"] ?? "";
        if (!genreId) {
          throw errorinCuy(400);
        }
        const page = parsePageParam(req.query["page"]);
        const sortRaw = typeof req.query["sort"] === "string" ? req.query["sort"].trim() : "";
        const order = ORDER_MAP[sortRaw] ?? "update";
        const params = new URLSearchParams();
        params.append("genre[]", genreId);
        params.set("order", order);
        params.set("page", String(page));

        const doc = await fetchDocument(baseUrl, `/anime/?${params.toString()}`);
        const animeList = animestreamParser.parseCards(doc);
        const pagination = animestreamParser.parsePagination(doc, page);
        res.json(setPayload(res, { data: { animeList }, pagination }));
      } catch (error) {
        next(error);
      }
    },

    async getAnimeDetails(req: Request, res: Response, next: NextFunction) {
      try {
        const animeId = req.params["animeId"] ?? "";
        if (!animeId) {
          throw errorinCuy(400);
        }
        const doc = await fetchDocument(baseUrl, `/anime/${encodeURIComponent(animeId)}/`);
        const details = animestreamParser.parseAnimeDetails(doc, animeId);
        res.json(setPayload(res, { data: { details } }));
      } catch (error) {
        next(error);
      }
    },

    async getEpisodeDetails(req: Request, res: Response, next: NextFunction) {
      try {
        const episodeId = req.params["episodeId"] ?? "";
        if (!episodeId) {
          throw errorinCuy(400);
        }
        const doc = await fetchDocument(baseUrl, `/${encodeURIComponent(episodeId)}/`);
        const details = animestreamParser.parseEpisodeDetails(doc, episodeId, sourceName);
        res.json(setPayload(res, { data: { details } }));
      } catch (error) {
        next(error);
      }
    },

    async getServerDetails(req: Request, res: Response, next: NextFunction) {
      try {
        const serverId = req.params["serverId"] ?? "";
        if (!serverId) {
          throw errorinCuy(400);
        }
        const url = getCachedMirrorUrl(serverId);
        res.json(setPayload(res, { data: { details: { url } } }));
      } catch (error) {
        next(error);
      }
    },
  };
}
