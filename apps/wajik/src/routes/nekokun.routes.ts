import { Router } from "express";
import { serverCache } from "@middlewares/cache.js";
import nekokunConfig from "@configs/nekokun.config.js";
import { createAnimestreamController } from "@controllers/animestream.controller.js";

const nekokunController = createAnimestreamController({
  sourceName: "nekokun",
  baseUrl: nekokunConfig.baseUrl,
});

const nekokunRouter = Router();

nekokunRouter.get("/", nekokunController.getRoot);
nekokunRouter.get("/ongoing", serverCache(10), nekokunController.getOngoingAnimes);
nekokunRouter.get("/completed", serverCache(10), nekokunController.getCompletedAnimes);
nekokunRouter.get("/anime", serverCache(10), nekokunController.getAnimeDirectory);
nekokunRouter.get("/search", serverCache(10), nekokunController.getSearchedAnimes);
nekokunRouter.get("/schedule", serverCache(10), nekokunController.getSchedule);
nekokunRouter.get("/genre", serverCache(10), nekokunController.getAllGenres);
nekokunRouter.get("/genre/:genreId", serverCache(10), nekokunController.getAnimesByGenre);
nekokunRouter.get("/anime/:animeId", serverCache(10), nekokunController.getAnimeDetails);
nekokunRouter.get("/episode/:episodeId", serverCache(10), nekokunController.getEpisodeDetails);
nekokunRouter.get("/server/:serverId", serverCache(10), nekokunController.getServerDetails);

export default nekokunRouter;
