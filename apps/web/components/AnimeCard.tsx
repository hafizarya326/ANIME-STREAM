import { SaveButton } from "./Watchlist";
import Link from "next/link";
import { SafeImage } from "./SafeImage";
import type { AnimeItem, Source } from "../lib/api";

interface AnimeCardProps {
  anime: AnimeItem;
  source?: Source;
  releaseTime?: string | null;
  airStatus?: "released" | "upcoming" | null;
  ribbon?: string;
  featured?: boolean;
  sizes?: string;
}

export function AnimeCard({
  anime,
  source = "otakudesu",
  releaseTime,
  airStatus,
  ribbon,
  featured = false,
  sizes,
}: AnimeCardProps) {
  const href = `/anime/${encodeURIComponent(anime.id)}?source=${source}`;

  const cleanScore =
    typeof anime.score === "string"
      ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
      : anime.score;

  if (featured) {
    return (
      <Link href={href} className="koma-lead group">
        <div className="koma-lead__media">
          <SafeImage
            src={anime.poster}
            alt={`Poster ${anime.title}`}
            sizes={sizes ?? "(max-width: 640px) 120px, (max-width: 1024px) 66vw, 40vw"}
            className="object-cover"
          />
          {anime.episodes && (
            <span className="poster-card__episode sm:hidden">
              Ep. {String(anime.episodes).replace(/^ep(?:isode)?\.?\s*/i, "")}
            </span>
          )}
        </div>

        <div className="koma-lead__caption">
          <div className="space-y-1">
            <h3 className="line-clamp-2 font-display text-lg leading-snug sm:text-xl lg:text-2xl">
              {anime.title}
            </h3>
            <div className="koma-lead__sub flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums sm:text-sm">
              {anime.episodes && <span>Episode {anime.episodes}</span>}
              {anime.releaseDay && <span>{anime.releaseDay}</span>}
              {anime.type && <span>{anime.type}</span>}
              {cleanScore && cleanScore !== "?" && <span>Skor {cleanScore}</span>}
            </div>
          </div>

          <span className="text-xs font-medium text-accent-text sm:hidden">
            Tonton sekarang
          </span>
        </div>
      </Link>
    );
  }

  return (
    <div className="poster-wrap"><Link href={href} className="poster-card group">
      <div className="poster-card__frame">
        <SafeImage
          src={anime.poster}
          alt={`Poster ${anime.title}`}
          sizes={sizes}
          className="object-cover"
        />

        {ribbon && (
          <span className="tag tag--accent absolute left-2 top-2">
            {ribbon}
          </span>
        )}

        {anime.episodes && (
          <span className="poster-card__episode">Ep. {String(anime.episodes).replace(/^ep(?:isode)?\.?\s*/i, "")}</span>
        )}
      </div>

      <div className="poster-card__body">
        <h3 className="poster-card__title">{anime.title}</h3>
        <div className="poster-card__meta">
          {anime.type && <span>{anime.type}</span>}
          {releaseTime && <span>{releaseTime}</span>}
          {airStatus && (
            <span>{airStatus === "released" ? "Sudah tayang" : "Akan tayang"}</span>
          )}
          {anime.releaseDay && !releaseTime && <span>{anime.releaseDay}</span>}
          {anime.latestReleaseDate && !releaseTime && (
            <span>{anime.latestReleaseDate}</span>
          )}
          {cleanScore && cleanScore !== "?" && <span>Skor {cleanScore}</span>}
        </div>
      </div>
    </Link>
      <SaveButton compact href={href} title={anime.title} />
    </div>
  );
}
