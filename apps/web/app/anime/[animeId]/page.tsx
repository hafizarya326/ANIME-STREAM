import { OfficialEpisodes } from "../../../components/OfficialEpisodes";
import Link from "next/link";
import type { Metadata } from "next";
import { Play, Star } from "lucide-react";
import { AnimeCard } from "../../../components/AnimeCard";
import { Badge } from "../../../components/Badge";
import { Breadcrumbs } from "../../../components/Breadcrumbs";
import { EpisodeList } from "../../../components/EpisodeList";
import { ErrorState } from "../../../components/ErrorState";
import { FallbackBanner } from "../../../components/FallbackBanner";
import { SafeImage } from "../../../components/SafeImage";
import { SectionHeader } from "../../../components/SectionHeader";
import {
  getAnimeDetail,
  pickSource,
  type AnimeItem,
} from "../../../lib/api";

interface PageProps {
  params: { animeId: string };
  searchParams?: Record<string, string | string[]>;
}

const getParam = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const source = pickSource(getParam(searchParams?.source));
  const decodedId = safeDecode(params.animeId);
  const detail = await getAnimeDetail(source, decodedId);

  const title = detail.data?.title ?? decodedId;
  const description = detail.data?.synopsis
    ? detail.data.synopsis.slice(0, 160)
    : `Nonton anime ${title} subtitle Indonesia di YoruverseAnime.`;

  return {
    title: source === "lendrive" ? `${title} - Daftar episode` : `${title} - Streaming Sub Indo`,
    description,
    openGraph: detail.data?.poster ? { images: [detail.data.poster] } : undefined,
  };
}

export default async function AnimeDetailPage({
  params,
  searchParams,
}: PageProps) {
  const source = pickSource(getParam(searchParams?.source));
  const decodedId = safeDecode(params.animeId);

  const detailResult = await getAnimeDetail(source, decodedId);

  if (!detailResult.data) {
    return (
      <div className="shell space-y-6 pt-6">
        <Breadcrumbs
          items={[{ label: decodedId, href: `/anime/${encodeURIComponent(decodedId)}` }]}
        />
        <ErrorState
          message={
            detailResult.status === 404
              ? `Judul “${decodedId}” tidak ditemukan atau sudah tidak tersedia.`
              : detailResult.error ?? "Gagal memuat detail anime."
          }
          action={
            <Link href="/browse" className="btn btn-primary">
              Jelajah katalog
            </Link>
          }
        />
      </div>
    );
  }

  const anime = detailResult.data;
  const firstEpisode =
    anime.episodes && anime.episodes.length > 0
      ? anime.episodes[anime.episodes.length - 1]
      : null;
  const latestEpisode =
    anime.episodes && anime.episodes.length > 0 ? anime.episodes[0] : null;

  const breadcrumbs = [
    { label: anime.title, href: `/anime/${encodeURIComponent(anime.id)}?source=${source}` },
  ];

  const cleanScore =
    typeof anime.score === "string"
      ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
      : anime.score;

  const recommendationItems: AnimeItem[] = (anime.recommendations ?? []).map((rec) => ({
    id: rec.animeId,
    title: rec.title,
    poster: rec.poster,
    episodes: null,
    latestReleaseDate: null,
    releaseDay: null,
  }));

  return (
    <div className="shell space-y-12 pb-10 pt-6">
      <Breadcrumbs items={breadcrumbs} />
      {anime.meta && <FallbackBanner meta={anime.meta} />}

      {/* Production Dossier */}
      <div className="dossier">
        {/* Left: framed poster & watch actions */}
        <div className="flex flex-col gap-3">
          <div className="dossier__poster">
            <div className="dossier__poster-frame">
              <SafeImage
                src={anime.poster}
                alt={`Poster ${anime.title}`}
                priority
                sizes="(max-width: 768px) 80vw, 360px"
                className="object-cover"
              />
            </div>
          </div>

          {latestEpisode && (
            <Link
              href={`/watch/${encodeURIComponent(latestEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
                anime.title,
              )}&episode=${encodeURIComponent(String(latestEpisode.episodeNumber ?? "Terbaru"))}`}
              className="btn btn-primary w-full"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{source === "lendrive" ? "Lihat" : "Tonton"} episode {latestEpisode.episodeNumber ?? "terbaru"}</span>
            </Link>
          )}

          {firstEpisode && firstEpisode.episodeId !== latestEpisode?.episodeId && (
            <Link
              href={`/watch/${encodeURIComponent(firstEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
                anime.title,
              )}&episode=${encodeURIComponent(String(firstEpisode.episodeNumber ?? "1"))}`}
              className="btn btn-ghost w-full"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{source === "lendrive" ? "Lihat" : "Mulai"} episode {firstEpisode.episodeNumber ?? "1"}</span>
            </Link>
          )}
        </div>

        {/* Right: title, specs, synopsis */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {anime.status && <Badge variant="yellow">{anime.status}</Badge>}
            {anime.type && <Badge variant="dark">{anime.type}</Badge>}
            {cleanScore && cleanScore !== "?" && (
              <span className="tag tabular-nums">
                <Star className="h-3.5 w-3.5 fill-accent text-accent-text" aria-hidden="true" />
                <span>Skor {cleanScore}</span>
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h1>{anime.title}</h1>
            {anime.japaneseTitle && (
              <p className="font-display text-base text-muted">{anime.japaneseTitle}</p>
            )}
          </div>

          {anime.genres && anime.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {anime.genres.map((genre) => (
                <span key={genre} className="tag">
                  {genre}
                </span>
              ))}
            </div>
          )}

          <dl className="spec-list">
            <div>
              <dt>Total episode</dt>
              <dd className="tabular-nums">
                {anime.episodes.length > 0
                  ? `${anime.episodes.length} episode`
                  : "Belum tersedia"}
              </dd>
            </div>
            <div>
              <dt>Jadwal tayang</dt>
              <dd>{anime.aired || "—"}</dd>
            </div>
            <div>
              <dt>Durasi</dt>
              <dd>{anime.duration || "—"}</dd>
            </div>
            <div>
              <dt>Studio</dt>
              <dd>{anime.studio || "—"}</dd>
            </div>
          </dl>

          {anime.synopsis && (
            <div className="space-y-2 border-t border-line pt-4">
              <h2 className="font-display text-lg text-ink">Sinopsis</h2>
              <p className="synopsis">{anime.synopsis}</p>
            </div>
          )}
        </div>
      </div>

      <OfficialEpisodes exact={anime.title} />
      <section>
        <SectionHeader
          title="Daftar episode"
          jp="各話一覧"
          subtitle={source === "lendrive" ? "Pilih episode untuk melihat informasi dan tautan unduhan." : "Pilih episode untuk memutar streaming takarir Bahasa Indonesia."}
          badge={`${anime.episodes.length} episode`}
        />

        <EpisodeList
          episodes={anime.episodes}
          animeTitle={anime.title}
          source={source}
        />
      </section>

      {recommendationItems.length > 0 && (
        <section>
          <SectionHeader
            title="Anime serupa"
            subtitle="Judul lain yang sejalan dengan tayangan ini."
          />

          <div className="rail">
            {recommendationItems.map((rec, idx) => (
              <AnimeCard
                key={`rec-${rec.id}-${idx}`}
                anime={rec}
                source={source}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
