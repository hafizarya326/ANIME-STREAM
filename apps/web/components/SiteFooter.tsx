import Link from "next/link";
import { Film, ShieldCheck } from "lucide-react";
import { SOURCES } from "../lib/api";

export function SiteFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t-2 border-accent bg-ink-2 pb-16 md:pb-0">
      <div
        className="halftone halftone-fade-r pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-35"
        aria-hidden="true"
      />

      <div className="page-shell relative z-10 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Colophon */}
          <div className="space-y-4 sm:col-span-2">
            <div className="flex items-center gap-3">
              <span
                className="grid h-9 w-9 place-items-center bg-accent font-jp text-lg text-ink -rotate-3 shadow-[3px_3px_0_0_#F2ECE0]"
                aria-hidden="true"
              >
                映
              </span>
              <div>
                <div className="font-display text-2xl uppercase tracking-wider text-paper leading-none">
                  ANIME<span className="text-accent">/</span>STREAM
                </div>
                <span className="label-jp text-[11px] text-accent">
                  アニメ配信プラットフォーム
                </span>
              </div>
            </div>

            <p className="max-w-md text-xs leading-relaxed text-muted sm:text-sm">
              Platform streaming anime Sub Indo berarsitektur multi-source Express BFF. Nikmati pemutar HLS/MP4 bergaya teater dengan perpindahan server mirror instan.
            </p>

            <div className="inline-flex items-center gap-2 border border-line bg-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-muted">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span>Multi-Source Resilient Architecture</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="kicker text-accent">
              Navigasi <span className="label-jp ml-1 text-muted font-normal">案内</span>
            </h4>
            <ul className="space-y-2.5 text-xs font-bold uppercase tracking-wider text-muted">
              <li>
                <Link href="/" className="hover:text-paper transition-colors">
                  Beranda Ongoing
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="hover:text-paper transition-colors">
                  Jadwal Tayang WIB
                </Link>
              </li>
              <li>
                <Link href="/browse" className="hover:text-paper transition-colors">
                  Jelajah & Genre
                </Link>
              </li>
            </ul>
          </div>

          {/* Upstream Providers */}
          <div className="space-y-3">
            <h4 className="kicker text-accent">
              Sumber Upstream <span className="label-jp ml-1 text-muted font-normal">配信元</span>
            </h4>
            <ul className="space-y-2.5 text-xs font-bold text-paper">
              {SOURCES.map((source) => (
                <li key={source.id}>
                  <Link
                    href={`/?source=${source.id}`}
                    className="group inline-flex items-center gap-2 transition-colors hover:text-accent"
                  >
                    <Film className="h-3.5 w-3.5 text-accent" />
                    <span className="uppercase tracking-wider">{source.label}</span>
                    <span className="border border-line bg-ink px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-muted group-hover:border-accent group-hover:text-paper">
                      {source.badge}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} ANIME-STREAM. Ink &amp; Shu Editorial UI.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Player Shortcuts: <span className="text-paper">SPACE</span> ·{" "}
            <span className="text-paper">F</span> ·{" "}
            <span className="text-paper">M</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
