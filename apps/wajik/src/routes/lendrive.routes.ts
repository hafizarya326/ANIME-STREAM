import { Router } from "express";
import { serverCache } from "@middlewares/cache.js";
import lendriveConfig from "@configs/lendrive.config.js";
import { createAnimestreamController } from "@controllers/animestream.controller.js";

const lendriveController = createAnimestreamController({
  sourceName: "lendrive",
  baseUrl: lendriveConfig.baseUrl,
});

const lendriveRouter = Router();

lendriveRouter.get("/", lendriveController.getRoot);
lendriveRouter.get("/ongoing", serverCache(10), lendriveController.getOngoingAnimes);
lendriveRouter.get("/completed", serverCache(10), lendriveController.getCompletedAnimes);
lendriveRouter.get("/anime", serverCache(10), lendriveController.getAnimeDirectory);
lendriveRouter.get("/search", serverCache(10), lendriveController.getSearchedAnimes);
lendriveRouter.get("/schedule", serverCache(10), lendriveController.getSchedule);
lendriveRouter.get("/genre", serverCache(10), lendriveController.getAllGenres);
lendriveRouter.get("/genre/:genreId", serverCache(10), lendriveController.getAnimesByGenre);
lendriveRouter.get("/anime/:animeId", serverCache(10), lendriveController.getAnimeDetails);
lendriveRouter.get("/episode/:episodeId", serverCache(10), lendriveController.getEpisodeDetails);
lendriveRouter.get("/server/:serverId", serverCache(10), lendriveController.getServerDetails);

export default lendriveRouter;
