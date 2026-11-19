import Link from "next/link";
import type { Metadata } from "next";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Tv,
  Layers,
} from "lucide-react";
import { Badge } from "../../../components/Badge";
import { Breadcrumbs } from "../../../components/Breadcrumbs";
import { DownloadList } from "../../../components/DownloadList";
import { EpisodeList } from "../../../components/EpisodeList";
import { ErrorState } from "../../../components/ErrorState";
import { FallbackBanner } from "../../../components/FallbackBanner";
import { SectionHeader } from "../../../components/SectionHeader";
import { VideoPlayer } from "../../../components/VideoPlayer";
import { getEpisodeDetail, pickSource, SOURCES } from "../../../lib/api";

interface PageProps {
  params: { episodeId: string };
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
  const decodedId = safeDecode(params.episodeId);
  const detail = await getEpisodeDetail(source, decodedId);

  const title = detail.data?.title ?? decodedId;
  return {
    title: `${title} - Streaming Sub Indo`,
    description: `Nonton online ${title} kualitas HD dengan takarir Bahasa Indonesia di ANIME-STREAM.`,
  };
}

export default async function WatchPage({ params, searchParams }: PageProps) {
  const source = pickSource(getParam(searchParams?.source));
  const rawTitle = getParam(searchParams?.title);
  const rawEpisode = getParam(searchParams?.episode);
  const decodedId = safeDecode(params.episodeId);

  const episodeResult = await getEpisodeDetail(source, decodedId);

  if (!episodeResult.data) {
    return (
      <div className="page-shell space-y-6 pt-6">
        <Breadcrumbs
          items={[
            { label: rawTitle || "Anime", href: "/" },
            { label: "Watch", href: `/watch/${encodeURIComponent(decodedId)}` },
          ]}
        />
        <ErrorState
          message={
            episodeResult.status === 404
              ? `Episode "${decodedId}" tidak ditemukan di sumber ${source}. Silakan pilih episode lain atau ganti provider streaming.`
              : episodeResult.error ?? "Episode tidak dapat dimuat."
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

  const episode = episodeResult.data;
  const episodeTitle = episode.title ?? `Episode ${rawEpisode || decodedId}`;
  const parentAnimeTitle = rawTitle || episode.animeId || "Anime";
  const parentAnimeHref = episode.animeId
    ? `/anime/${encodeURIComponent(episode.animeId)}?source=${source}`
    : rawTitle
      ? `/?q=${encodeURIComponent(rawTitle)}&source=${source}`
      : `/?source=${source}`;

  const breadcrumbs = [
    { label: parentAnimeTitle, href: parentAnimeHref },
    { label: episodeTitle, href: `/watch/${encodeURIComponent(decodedId)}?source=${source}` },
  ];

  // Navigation URLs
  const prevHref = episode.prevEpisode?.episodeId
    ? `/watch/${encodeURIComponent(episode.prevEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
        parentAnimeTitle
      )}`
    : null;

  const nextHref = episode.nextEpisode?.episodeId
    ? `/watch/${encodeURIComponent(episode.nextEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
        parentAnimeTitle
      )}`
    : null;

  const isDownloadOnly =
    source === "lendrive" &&
    !episode.streaming.url &&
    !episode.streaming.directUrl;

  return (
    <div>
      {/* Top Band: Dedicated Download Hub for Lendrive or Dark Theater for Streaming */}
      <div className="border-b border-line bg-[#050507] pt-4 pb-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs items={breadcrumbs} />
            {episode.animeId && (
              <Link
                href={parentAnimeHref}
                className="btn btn-dark min-h-[36px] px-3 text-xs"
              >
                <Tv className="h-3.5 w-3.5 text-accent" />
                <span>Detail Anime</span>
              </Link>
            )}
          </div>

          {episode.meta && <FallbackBanner meta={episode.meta} />}

          {/* Compact Header */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {isDownloadOnly ? (
                  <span className="kicker text-accent">
                    <span className="label-jp font-normal mr-1">ダウンロード</span>· Mode Unduhan (x265 / HEVC)
                  </span>
                ) : (
                  <span className="kicker text-accent">
                    <span className="label-jp font-normal mr-1">再生中</span>· Now Watching
                  </span>
                )}
                <Badge variant="yellow">{source}</Badge>
                {isDownloadOnly ? (
                  <>
                    <Badge variant="cyan">Download Only</Badge>
                    <Badge variant="outline">
                      {episode.downloads.length} Tautan Unduhan
                    </Badge>
                  </>
                ) : (
                  <>
                    {episode.streaming.format && (
                      <Badge variant="dark">
                        {episode.streaming.isDirect ? "Direct MP4 / HLS" : "Iframe Stream"}
                      </Badge>
                    )}
                    {episode.server && episode.server.length > 0 && (
                      <Badge variant="outline">
                        {episode.server.reduce((sum, q) => sum + q.serverList.length, 0)} Mirror
                      </Badge>
                    )}
                  </>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-poster text-paper leading-tight">
                {episodeTitle}
              </h1>

              {isDownloadOnly && (
                <p className="inline-flex items-center gap-2 text-xs font-medium text-muted">
                  <Download className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>
                    Lendrive menyediakan file unduhan x265/HEVC (tanpa stream). Pilih resolusi dan mirror di bawah untuk mengunduh episode ini.
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Primary Content: Download Mirrors (Lendrive) or Video Player (Streaming sources) */}
          {isDownloadOnly ? (
            <DownloadList downloads={episode.downloads} />
          ) : (
            <VideoPlayer
              streamUrl={episode.streaming.url}
              directUrl={episode.streaming.directUrl}
              format={episode.streaming.format}
              title={episodeTitle}
              source={source}
              servers={episode.server}
            />
          )}

          {/* Clear Episode Navigation Bar */}
          <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-between pt-1">
            {prevHref ? (
              <Link href={prevHref} className="btn btn-dark text-sm">
                <ChevronLeft className="h-4 w-4" />
                <span>Episode Sebelumnya</span>
              </Link>
            ) : (
              <div className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 border border-line/50 bg-ink px-4 text-xs font-bold uppercase tracking-wider text-muted/40">
                <ChevronLeft className="h-4 w-4" />
                <span>Episode Pertama</span>
              </div>
            )}

            <Link
              href={parentAnimeHref}
              className="col-span-2 sm:col-span-1 btn btn-ghost text-sm"
            >
              <Layers className="h-4 w-4" />
              <span>Semua Episode</span>
            </Link>

            {nextHref ? (
              <Link href={nextHref} className="btn btn-primary text-sm">
                <span>Episode Berikutnya</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <div className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 border border-line/50 bg-ink px-4 text-xs font-bold uppercase tracking-wider text-muted/40">
                <span>Episode Terbaru</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sibling Episodes & Download Mirrors */}
      <div className="page-shell space-y-12 pt-10">
        {episode.episodeList && episode.episodeList.length > 0 && (
          <section className="space-y-6">
            <SectionHeader
              title="Daftar Episode Lengkap"
              subtitle="Pindah ke episode lain tanpa meninggalkan halaman"
              badge={`${episode.episodeList.length} EPS`}
              jp="エピソード一覧"
            />
            <EpisodeList
              episodes={episode.episodeList}
              animeTitle={parentAnimeTitle}
              source={source}
              activeEpisodeId={decodedId}
            />
          </section>
        )}

        {!isDownloadOnly && (
          <section>
            <DownloadList downloads={episode.downloads} />
          </section>
        )}
      </div>
    </div>
  );
}
