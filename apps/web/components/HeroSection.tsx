"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Info,
  Star,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pause,
} from "lucide-react";
import { SafeImage } from "./SafeImage";
import type { AnimeItem, Source } from "../lib/api";

interface HeroSectionProps {
  anime: AnimeItem | null;
  slides?: AnimeItem[];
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
  const detailHref = `/anime/${encodeURIComponent(current.id)}?source=${source}`;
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
      aria-label="Anime Pilihan"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="relative flex min-h-[70vh] md:min-h-[78vh] max-h-[780px] items-end overflow-hidden border-b-2 border-accent bg-ink clip-diag-b"
    >
      {/* Stacked Full-Bleed Backdrops */}
      {items.map((slide, idx) => {
        const isActive = idx === safeIndex;
        return (
          <div
            key={`${slide.id}-${idx}`}
            aria-hidden={!isActive}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
              isActive ? "opacity-100 z-0" : "opacity-0 z-0"
            }`}
          >
            {slide.poster && (
              <SafeImage
                src={slide.poster}
                alt=""
                loading={idx === 0 ? "eager" : "lazy"}
                className={`h-full w-full object-cover object-center brightness-[0.38] contrast-[1.15] saturate-[1.15] ${
                  isActive ? "animate-kenburns" : ""
                }`}
              />
            )}
          </div>
        );
      })}

      {/* Editorial Scrims & Halftone Overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-accent/15 via-transparent to-transparent"
        aria-hidden="true"
      />
      <div
        className="halftone halftone-fade-r pointer-events-none absolute inset-y-0 right-0 w-2/3 opacity-40"
        aria-hidden="true"
      />

      {/* Vertical Japanese Watermark */}
      <div
        aria-hidden="true"
        className="label-jp pointer-events-none absolute right-6 top-8 hidden select-none text-[7.5rem] leading-none text-paper/[0.045] [writing-mode:vertical-rl] lg:block"
      >
        放送中
      </div>

      {/* Foreground Editorial Split */}
      <div className="page-shell relative z-10 grid w-full items-end gap-8 pt-12 pb-16 md:grid-cols-[1fr_240px] md:pt-16 md:pb-24 lg:grid-cols-[1fr_300px]">
        {/* Left: Typography & Actions */}
        <div key={current.id} className="animate-rise space-y-5">
          {/* Stamp Row */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="tag -rotate-2 bg-accent text-ink animate-slap">
              ONGOING · <span className="label-jp font-normal">放送中</span>
            </span>

            {items.length > 1 && (
              <span className="border border-line bg-ink-2 px-2 py-0.5 font-mono text-[11px] font-bold tracking-widest text-paper">
                0{safeIndex + 1} / 0{items.length}
              </span>
            )}

            <span className="tag border border-line bg-ink-2 text-muted">
              {source}
            </span>

            {cleanScore && cleanScore !== "?" && (
              <span className="tag border border-paper/40 bg-ink-2 text-paper">
                <Star className="h-3 w-3 fill-accent text-accent" />
                <span>{cleanScore}</span>
              </span>
            )}

            {current.episodes && (
              <span className="tag bg-paper text-ink">
                EP {current.episodes}
              </span>
            )}

            {current.releaseDay && (
              <span className="tag border border-line bg-ink-2 text-paper">
                <Calendar className="h-3 w-3 text-accent" />
                <span>{current.releaseDay}</span>
              </span>
            )}
          </div>

          {/* Giant Poster Headline */}
          <h1 className="title-poster line-clamp-3 text-4xl text-paper sm:text-6xl lg:text-[4.5rem] xl:text-[5.25rem]">
            {current.title}
          </h1>

          {/* Crisp Real Metadata Summary */}
          <p className="max-w-xl text-xs font-semibold uppercase tracking-[0.14em] text-muted sm:text-sm">
            {current.releaseDay ? `Rilis ${current.releaseDay} · ` : ""}
            {current.latestReleaseDate
              ? `Update ${current.latestReleaseDate} · `
              : ""}
            Takarir Indonesia · Sumber {source}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link href={detailHref} className="btn btn-primary">
              <Play className="h-4 w-4 fill-ink" />
              <span>Tonton Sekarang</span>
            </Link>
            <Link href={detailHref} className="btn btn-ghost">
              <Info className="h-4 w-4" />
              <span>Detail Anime</span>
            </Link>
          </div>

          {/* Carousel Controls */}
          {items.length > 1 && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Slide sebelumnya"
                  className="grid h-11 w-11 place-items-center border border-line bg-ink-2/90 text-paper transition-colors hover:border-accent hover:text-accent"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Slide berikutnya"
                  className="grid h-11 w-11 place-items-center border border-line bg-ink-2/90 text-paper transition-colors hover:border-accent hover:text-accent"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? "Lanjutkan rotasi otomatis" : "Jeda rotasi otomatis"}
                  className="grid h-11 w-11 place-items-center border border-line bg-ink-2/90 text-muted transition-colors hover:border-accent hover:text-paper"
                >
                  {isPaused ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2" role="tablist" aria-label="Pilih slide">
                {items.map((slide, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={`dot-${slide.id}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide ${idx + 1}: ${slide.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className="group flex min-h-[24px] items-center py-2"
                    >
                      <span
                        className={`relative block h-1.5 overflow-hidden bg-line transition-all duration-300 ${
                          active ? "w-12" : "w-5 group-hover:w-7 group-hover:bg-muted"
                        }`}
                      >
                        {active && (
                          <span
                            key={`prog-${safeIndex}-${isPaused ? "paused" : "run"}`}
                            className="absolute inset-0 origin-left bg-accent"
                            style={
                              isPaused
                                ? undefined
                                : { animation: "progress 7s linear both" }
                            }
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Floating Tilted Key Visual Poster */}
        <Link
          href={detailHref}
          aria-label={`Buka detail ${current.title}`}
          className="group relative hidden md:block aspect-[2/3] w-full overflow-hidden border-2 border-paper bg-ink-2 shadow-sticker-lg rotate-[2deg] transition-transform duration-300 hover:rotate-0"
        >
          <SafeImage
            src={current.poster}
            alt={current.title}
            loading="eager"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="ribbon">
            {current.episodes ? `EP ${current.episodes}` : "AIRING"}
          </div>

          <div className="absolute inset-x-0 bottom-0 border-t border-paper/30 bg-ink/90 px-3 py-2 flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-paper">
            <span>KEY VISUAL // 0{safeIndex + 1}</span>
            <span className="text-accent">SUB INDO</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
