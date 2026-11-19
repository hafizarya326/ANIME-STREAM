import Link from "next/link";
import type { Metadata } from "next";
import {
  Play,
  Download,
  Star,
  Clock,
  Calendar,
  Layers,
  Building,
} from "lucide-react";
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
  SOURCES,
  type AnimeItem,
} from "../../../lib/api";

interface PageProps {
  params: { animeId: string };
  searchParams?: Record<string, string | string[]>;
}

const getParam = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

// Route params are normally already decoded by Next; calling decodeURIComponent
// a second time must never crash the page on a malformed "%" sequence (e.g. a
// slug containing a literal percent sign).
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
    : `Nonton anime ${title} subtitle Indonesia di ANIME-STREAM.`;

  return {
    title: `${title} - Streaming Sub Indo`,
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
      <div className="page-shell space-y-6 pt-6">
        <Breadcrumbs
          items={[{ label: decodedId, href: `/anime/${encodeURIComponent(decodedId)}` }]}
        />
        <ErrorState
          message={
            detailResult.status === 404
              ? `Anime dengan ID "${decodedId}" tidak ditemukan di sumber ${source}. Coba cari judul lain atau ganti provider.`
              : detailResult.error ?? "Gagal memuat detail anime."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href={`/?source=${source}`} className="btn btn-primary">
                Kembali ke Beranda
              </Link>
              {SOURCES.filter((s) => s.id !== source).map((alt) => (
                <Link
                  key={alt.id}
                  href={`/?source=${alt.id}`}
                  className="btn btn-dark"
                >
                  Coba {alt.label}
                </Link>
              ))}
            </div>
          }
        />
      </div>
    );
  }

  const anime = detailResult.data;
  const firstEpisode = anime.episodes && anime.episodes.length > 0
    ? anime.episodes[anime.episodes.length - 1] // usually episode 1 is at the end or begin
    : null;
  const latestEpisode = anime.episodes && anime.episodes.length > 0
    ? anime.episodes[0]
    : null;

  const breadcrumbs = [
    { label: anime.title, href: `/anime/${encodeURIComponent(anime.id)}?source=${source}` },
  ];

  const cleanScore = typeof anime.score === "string"
    ? anime.score.replace(/^Rating\s*:\s*/i, "").trim()
    : anime.score;

  // Adapt recommendations to AnimeItem
  const recommendationItems: AnimeItem[] = (anime.recommendations ?? []).map((rec) => ({
    id: rec.animeId,
    title: rec.title,
    poster: rec.poster,
    episodes: null,
    latestReleaseDate: null,
    releaseDay: null,
  }));

  const isDownloadSource = source === "lendrive";

  return (
    <div>
      {/* Full-Bleed Atmospheric Backdrop */}
      <div className="relative h-[240px] sm:h-[320px] lg:h-[380px] overflow-hidden border-b border-line bg-ink">
        {anime.poster && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <SafeImage
              src={anime.poster}
              alt=""
              loading="eager"
              className="h-full w-full object-cover object-center scale-110 brightness-[0.28] contrast-[1.2] saturate-[1.15] blur-[2px]"
            />
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/50"
          aria-hidden="true"
        />
        <div
          className="halftone halftone-fade-b pointer-events-none absolute inset-0 opacity-45"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="label-jp pointer-events-none absolute right-8 top-6 hidden select-none text-[6rem] leading-none text-paper/[0.045] [writing-mode:vertical-rl] lg:block"
        >
          作品詳細
        </div>

        <div className="page-shell relative z-10 pt-5 space-y-4">
          <Breadcrumbs items={breadcrumbs} />
          {anime.meta && <FallbackBanner meta={anime.meta} />}
        </div>
      </div>

      {/* Overlapping Editorial Detail Block */}
      <div className="page-shell relative z-10 -mt-28 sm:-mt-40 lg:-mt-48 pb-10">
        <div className="grid items-start gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
          {/* Left: Overlapping Portrait Poster & Primary Actions */}
          <div className="flex flex-col items-center gap-3.5">
            <div className="relative aspect-[2/3] w-48 sm:w-56 md:w-full overflow-hidden border-2 border-paper bg-ink-2 shadow-sticker-lg">
              <SafeImage
                src={anime.poster}
                alt={anime.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
              {anime.status && (
                <div className="tag -rotate-2 absolute left-3 top-3 bg-accent text-ink shadow-[3px_3px_0_0_#0B0B0D]">
                  {anime.status}
                </div>
              )}
            </div>

            {latestEpisode && (
              <Link
                href={`/watch/${encodeURIComponent(latestEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
                  anime.title
                )}&episode=${encodeURIComponent(String(latestEpisode.episodeNumber ?? "Terbaru"))}`}
                className="btn btn-primary w-full max-w-[280px] md:max-w-none"
              >
                {isDownloadSource ? (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Unduh Episode Terbaru</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-ink" />
                    <span>Nonton Episode Terbaru</span>
                  </>
                )}
              </Link>
            )}

            {firstEpisode && firstEpisode.episodeId !== latestEpisode?.episodeId && (
              <Link
                href={`/watch/${encodeURIComponent(firstEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
                  anime.title
                )}&episode=${encodeURIComponent(String(firstEpisode.episodeNumber ?? "1"))}`}
                className="btn btn-dark w-full max-w-[280px] md:max-w-none"
              >
                {isDownloadSource ? (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Unduh Episode {firstEpisode.episodeNumber ?? "1"}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Mulai Episode {firstEpisode.episodeNumber ?? "1"}</span>
                  </>
                )}
              </Link>
            )}
          </div>

          {/* Right: Title, Tags, Specs & Synopsis */}
          <div className="space-y-6 md:pt-8">
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="yellow">{source}</Badge>
              {anime.type && <Badge variant="cyan">{anime.type}</Badge>}
              {cleanScore && cleanScore !== "?" && (
                <span className="inline-flex items-center gap-1 border border-paper bg-ink px-2.5 py-0.5 text-xs font-extrabold text-paper">
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                  <span>{cleanScore}</span>
                </span>
              )}
              {anime.status && (
                <Badge variant="dark">{anime.status}</Badge>
              )}
            </div>

            {/* Title & Japanese Subtitle */}
            <div>
              <h1 className="title-poster text-4xl sm:text-5xl lg:text-6xl text-paper">
                {anime.title}
              </h1>
              {anime.japaneseTitle && (
                <p className="label-jp mt-2 text-sm text-muted">
                  {anime.japaneseTitle}
                </p>
              )}
            </div>

            {/* Genres */}
            {anime.genres && anime.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {anime.genres.map((genre) => (
                  <span
                    key={genre}
                    className="border border-line bg-ink-2 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-paper transition-colors hover:border-accent hover:text-accent"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Compact 4-cell Metadata Grid */}
            <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              <div className="bg-ink-2 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                  <Layers className="h-3.5 w-3.5 text-accent" />
                  <span>Total Episode</span>
                </div>
                <p className="mt-1 font-display text-lg uppercase tracking-poster text-paper">
                  {anime.episodes.length > 0 ? `${anime.episodes.length} Eps` : "Unknown"}
                </p>
              </div>

              <div className="bg-ink-2 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                  <Calendar className="h-3.5 w-3.5 text-accent" />
                  <span>Jadwal Tayang</span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-paper">
                  {anime.aired || "-"}
                </p>
              </div>

              <div className="bg-ink-2 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  <span>Durasi</span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-paper">
                  {anime.duration || "-"}
                </p>
              </div>

              <div className="bg-ink-2 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                  <Building className="h-3.5 w-3.5 text-accent" />
                  <span>Studio</span>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-paper">
                  {anime.studio || "-"}
                </p>
              </div>
            </div>

            {/* Synopsis */}
            {anime.synopsis && (
              <div className="panel border-l-4 border-l-accent p-4 sm:p-5 space-y-2">
                <h3 className="kicker text-accent">
                  <span className="label-jp mr-1.5 font-normal">あらすじ</span>· Sinopsis &amp; Alur Cerita
                </h3>
                <p className="text-sm leading-relaxed text-paper/90 whitespace-pre-line">
                  {anime.synopsis}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Below-the-fold: Episodes & Recommendations */}
      <div className="page-shell space-y-14 pt-4">
        <section className="space-y-6">
          <SectionHeader
            title={isDownloadSource ? "Daftar Unduhan Episode" : "Daftar Episode"}
            subtitle={
              isDownloadSource
                ? "Pilih episode untuk mengunduh anime format x265/HEVC (Lendrive)"
                : "Pilih episode untuk menonton streaming dengan takarir Bahasa Indonesia"
            }
            badge={`${anime.episodes.length} EPISODE`}
            jp={isDownloadSource ? "ダウンロード" : "エピソード"}
          />

          <EpisodeList
            episodes={anime.episodes}
            animeTitle={anime.title}
            source={source}
          />
        </section>

        {recommendationItems.length > 0 && (
          <section className="space-y-6 reveal">
            <SectionHeader
              title="Anime Serupa & Rekomendasi"
              subtitle="Judul menarik lainnya yang mungkin kamu sukai"
              badge="Rekomendasi"
              jp="おすすめ"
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
    </div>
  );
}
