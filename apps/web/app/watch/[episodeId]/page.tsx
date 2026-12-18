import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Layers, Tv } from "lucide-react";
import { Badge } from "../../../components/Badge";
import { Breadcrumbs } from "../../../components/Breadcrumbs";
import { DownloadList } from "../../../components/DownloadList";
import { EpisodeList } from "../../../components/EpisodeList";
import { ErrorState } from "../../../components/ErrorState";
import { FallbackBanner } from "../../../components/FallbackBanner";
import { SectionHeader } from "../../../components/SectionHeader";
import { VideoPlayer } from "../../../components/VideoPlayer";
import { getEpisodeDetail, pickSource } from "../../../lib/api";

interface PageProps {
  params: { episodeId: string };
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
  const decodedId = safeDecode(params.episodeId);
  const detail = await getEpisodeDetail(source, decodedId);

  const title = detail.data?.title ?? decodedId;
  if (source === "lendrive") return { title: `${title} - Info episode` };
  return {
    title: `${title} - Streaming Sub Indo`,
    description: `Nonton online ${title} dengan takarir Bahasa Indonesia di YoruverseAnime.`,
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
      <div className="theater-mode pb-8">
        <div className="shell space-y-6 pt-6">
          <Breadcrumbs
            items={[
              { label: rawTitle || "Anime", href: "/" },
              { label: "Tonton", href: `/watch/${encodeURIComponent(decodedId)}` },
            ]}
          />
          <ErrorState
            message={
              episodeResult.status === 404
                ? `Episode “${decodedId}” tidak ditemukan atau belum tersedia.`
                : episodeResult.error ?? "Episode tidak dapat dimuat."
            }
            action={
              <Link href="/browse" className="btn btn-primary">
                Jelajah katalog
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const episode = episodeResult.data;
  const episodeTitle = episode.title ?? `Episode ${rawEpisode || decodedId}`;
  const parentAnimeTitle = rawTitle || episode.animeId || "Anime";
  const parentAnimeHref = episode.animeId
    ? `/anime/${encodeURIComponent(episode.animeId)}?source=${source}`
    : rawTitle
      ? `/?q=${encodeURIComponent(rawTitle)}`
      : "/";

  const breadcrumbs = [
    { label: parentAnimeTitle, href: parentAnimeHref },
    { label: episodeTitle, href: `/watch/${encodeURIComponent(decodedId)}?source=${source}` },
  ];

  const prevHref = episode.prevEpisode?.episodeId
    ? `/watch/${encodeURIComponent(episode.prevEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
        parentAnimeTitle,
      )}`
    : null;

  const nextHref = episode.nextEpisode?.episodeId
    ? `/watch/${encodeURIComponent(episode.nextEpisode.episodeId)}?source=${source}&title=${encodeURIComponent(
        parentAnimeTitle,
      )}`
    : null;

  const mirrorCount = (episode.server ?? []).reduce(
    (sum, q) => sum + q.serverList.length,
    0,
  );

  return (
    <div className="theater-mode pb-8">
      {/* Theater Screening Room — player dominates immediately above the fold */}
      <div className="border-b border-line bg-paper pb-6 pt-3">
        <div className="theater space-y-4">
          <div className="theater__bar">
            <Breadcrumbs items={breadcrumbs} />
            {episode.animeId && (
              <Link href={parentAnimeHref} className="btn btn-sm btn-ghost hidden sm:inline-flex">
                <Tv className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
                <span>Detail anime</span>
              </Link>
            )}
          </div>

          {episode.meta && <FallbackBanner meta={episode.meta} />}

          {source === "lendrive" && !episode.streaming.url && !episode.streaming.directUrl && !mirrorCount ? (
            <p className="empty-state">
              Pemutar tidak tersedia untuk episode ini.
              {episode.downloads.length > 0 && <a className="ml-2 underline" href="#downloads">Lihat unduhan</a>}
            </p>
          ) : <VideoPlayer
            streamUrl={episode.streaming.url}
            directUrl={episode.streaming.directUrl}
            format={episode.streaming.format}
            title={episodeTitle}
            source={source}
            servers={episode.server}
          />}

          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {episode.streaming.format && episode.streaming.format !== "unknown" && (
                  <Badge variant={episode.streaming.isDirect ? "yellow" : "cyan"}>
                    {episode.streaming.isDirect ? "Stream langsung" : "Embed"}
                  </Badge>
                )}
                {mirrorCount > 0 && (
                  <Badge variant="outline">{mirrorCount} mirror tersedia</Badge>
                )}
              </div>

              <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                {episodeTitle}
              </h1>
            </div>
          </div>

          {/* Episode navigation */}
          <div className="grid grid-cols-2 gap-3 pt-1 sm:flex sm:items-center sm:justify-between">
            {prevHref ? (
              <Link href={prevHref} className="btn btn-ghost btn-sm">
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Episode sebelumnya</span>
              </Link>
            ) : (
              <span aria-disabled="true" className="btn btn-ghost btn-sm opacity-45">
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Episode pertama</span>
              </span>
            )}

            <Link
              href={parentAnimeHref}
              className="btn btn-ghost btn-sm col-span-2 sm:col-span-1"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Semua episode</span>
            </Link>

            {nextHref ? (
              <Link href={nextHref} className="btn btn-primary btn-sm">
                <span>Episode berikutnya</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <span aria-disabled="true" className="btn btn-ghost btn-sm opacity-45">
                <span>Episode terbaru</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sibling episodes & downloads */}
      <div className="shell space-y-12 pt-10">
        {episode.episodeList && episode.episodeList.length > 0 && (
          <section>
            <SectionHeader
              title="Daftar episode lengkap"
              subtitle="Pindah ke episode lain tanpa keluar dari ruang putar."
              badge={`${episode.episodeList.length} episode`}
            />
            <EpisodeList
              episodes={episode.episodeList}
              animeTitle={parentAnimeTitle}
              source={source}
              activeEpisodeId={decodedId}
            />
          </section>
        )}

        <section id="downloads">
          <SectionHeader
            title="Unduh episode"
            subtitle="Tautan unduhan alternatif bila tersedia."
          />
          <DownloadList downloads={episode.downloads} />
        </section>
      </div>
    </div>
  );
}
