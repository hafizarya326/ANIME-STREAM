"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SafeImage } from "./SafeImage";
import type { AnimeItem, Source } from "../lib/api";

type HeroAnime = AnimeItem & { source?: Source };

interface HeroSectionProps {
  anime: HeroAnime | null;
  slides?: HeroAnime[];
  source?: Source;
}

export function HeroSection({
  anime,
  slides,
  source = "otakudesu",
}: HeroSectionProps) {
  const items =
    slides && slides.length > 0 ? slides.slice(0, 5) : anime ? [anime] : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const firstId = items[0]?.id;
  useEffect(() => {
    setActiveIndex(0);
  }, [firstId, source]);

  // Auto-advance the featured showcase every 7s, pausing on hover/focus and
  // disabling automatically under prefers-reduced-motion (WCAG 2.2.2).
  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused]);

  if (items.length === 0) return null;

  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const current = items[safeIndex];
  const itemSource = current.source ?? source;
  const detailHref = `/anime/${encodeURIComponent(current.id)}?source=${itemSource}`;
  const cleanScore =
    typeof current.score === "string"
      ? current.score.replace(/^Rating\s*:\s*/i, "").trim()
      : current.score;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % items.length);

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Anime pilihan"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="koma-hero"
    >
      <div className="shell koma-hero__grid">
        <div className="jp-spine hidden lg:flex" aria-hidden="true">
          放送中
        </div>

        <div className="flex min-w-0 flex-col justify-center gap-6 lg:gap-8">
          <div className="space-y-4">
            <div className="flex items-start gap-4 lg:block">
              <Link
                href={detailHref}
                aria-label={`Buka detail ${current.title}`}
                className="relative aspect-[2/3] w-28 shrink-0 overflow-hidden border-2 border-frame bg-paper-3 sm:w-36 lg:hidden"
              >
                <SafeImage
                  src={current.poster}
                  alt={`Poster ${current.title}`}
                  priority
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1 space-y-2.5 lg:space-y-4">
                <h1 className="max-w-[16ch] text-ink">{current.title}</h1>

                <div className="flex flex-wrap items-center gap-y-1 text-sm text-muted">
                  <span className="font-medium text-ink">Sub Indo</span>
                  {current.episodes && (
                    <span className="ml-3 border-l border-line pl-3 tabular-nums">
                      Ep. {current.episodes}
                    </span>
                  )}
                  {current.releaseDay && (
                    <span className="ml-3 border-l border-line pl-3">
                      Rilis {current.releaseDay}
                    </span>
                  )}
                  {cleanScore && cleanScore !== "?" && (
                    <span className="ml-3 border-l border-line pl-3 tabular-nums">
                      Skor {cleanScore}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="lead">
              {current.episodes
                ? `Episode ${current.episodes} terbaru tersedia dengan takarir Bahasa Indonesia.`
                : "Serial sedang tayang tersedia dengan takarir Bahasa Indonesia."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href={detailHref} className="btn btn-primary">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Tonton sekarang</span>
              </Link>
              <Link href="/schedule" className="btn btn-ghost">
                Jadwal minggu ini
              </Link>
            </div>
          </div>

          {items.length > 1 && (
            <div className="max-w-xl space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="label">Pilihan tayang</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Judul sebelumnya"
                    className="grid h-11 w-11 place-items-center rounded-control border border-control bg-paper text-ink transition-colors hover:border-ink"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Judul berikutnya"
                    className="grid h-11 w-11 place-items-center rounded-control border border-control bg-paper text-ink transition-colors hover:border-ink"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? "Lanjutkan rotasi otomatis" : "Jeda rotasi otomatis"}
                    className="grid h-11 w-11 place-items-center rounded-control border border-control bg-paper text-ink transition-colors hover:border-ink"
                  >
                    {isPaused ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="hero-strip">
                {items.map((item, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      aria-current={active ? "true" : undefined}
                      aria-label={`Tampilkan ${item.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`relative aspect-[2/3] w-full overflow-hidden border-2 bg-paper-3 transition-colors ${
                        active
                          ? "border-accent opacity-100"
                          : "border-frame/30 opacity-75 hover:border-frame hover:opacity-100"
                      }`}
                    >
                      <SafeImage
                        src={item.poster}
                        alt=""
                        sizes="96px"
                        className="object-cover"
                      />
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-1 bg-accent"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="hidden w-full max-w-[410px] justify-self-end lg:block">
          <Link
            href={detailHref}
            aria-label={`Buka detail ${current.title}`}
            className="koma-hero__plate block no-underline"
          >
            <div className="koma-hero__poster">
              <div key={current.id} className="hero-keyart relative h-full w-full">
                <SafeImage
                  src={current.poster}
                  alt={`Poster ${current.title}`}
                  priority
                  sizes="410px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="obi-bar flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-obi-ink">
                  {current.title}
                </p>
                <p className="text-xs text-obi-muted">
                  {current.releaseDay ? `Jadwal ${current.releaseDay}` : "Sub Indo"}
                </p>
              </div>
              <span className="shrink-0 font-display text-lg tabular-nums text-obi-ink">
                {current.episodes ? `Ep. ${current.episodes}` : "Ongoing"}
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
