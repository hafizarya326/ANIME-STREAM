"use client";

import { Watchlist } from "./Watchlist";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CalendarClock, LayoutGrid, Home, Search, X } from "lucide-react";
import { SearchBar } from "./SearchBar";

function HeaderContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const isHomeActive = pathname === "/";
  const isScheduleActive = pathname === "/schedule";
  const isBrowseActive = pathname === "/browse";

  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || searchOpen) return;
      if (typeof window === "undefined" || window.innerWidth >= 1024) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setSearchOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  return (
    <>
      <header className="masthead">
        <div className="shell masthead__inner">
          <div className="flex items-center gap-8">
            <Link href="/" className="wordmark" aria-label="YoruverseAnime, beranda">
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><path fill="#ff365d" d="M1 31 15 5Q18 0 21 5L35 31H25L18 16 11 31Z"/><path fill="white" d="M15 23v11l9-5.5z"/></svg>Yoruverse<span>Anime</span>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
              <Link
                href="/"
                aria-current={isHomeActive ? "page" : undefined}
                className="nav-link"
              >
                Beranda
              </Link>
              <Link
                href="/schedule"
                aria-current={isScheduleActive ? "page" : undefined}
                className="nav-link"
              >
                Jadwal
              </Link>
              <Link
                href="/browse"
                aria-current={isBrowseActive ? "page" : undefined}
                className="nav-link"
              >
                Jelajah
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 lg:w-full lg:max-w-sm">
            <div className="hidden w-full lg:block">
              <SearchBar placeholder="Cari judul anime" />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Tutup pencarian" : "Cari anime"}
              aria-expanded={searchOpen}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-control border border-control bg-paper-2 text-ink transition-colors hover:border-ink lg:hidden"
            >
              {searchOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          <Watchlist />
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-paper-2 py-3 lg:hidden">
            <div className="shell">
              <SearchBar
                autoFocus
                onEscape={() => setSearchOpen(false)}
                placeholder="Cari judul anime"
              />
            </div>
          </div>
        )}
      </header>

      <nav aria-label="Navigasi seluler" className="mobile-bar md:hidden">
        <Link
          href="/"
          aria-current={isHomeActive ? "page" : undefined}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium whitespace-nowrap transition-colors ${
            isHomeActive ? "border-accent text-ink" : "border-transparent text-muted"
          }`}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Beranda</span>
        </Link>
        <Link
          href="/schedule"
          aria-current={isScheduleActive ? "page" : undefined}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium whitespace-nowrap transition-colors ${
            isScheduleActive ? "border-accent text-ink" : "border-transparent text-muted"
          }`}
        >
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
          <span>Jadwal</span>
        </Link>
        <Link
          href="/browse"
          aria-current={isBrowseActive ? "page" : undefined}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium whitespace-nowrap transition-colors ${
            isBrowseActive ? "border-accent text-ink" : "border-transparent text-muted"
          }`}
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          <span>Jelajah</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((prev) => !prev);
            if (!searchOpen) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium whitespace-nowrap transition-colors ${
            searchOpen ? "border-accent text-ink" : "border-transparent text-muted"
          }`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Cari</span>
        </button>
      </nav>
    </>
  );
}

export function SiteHeader() {
  return (
    <Suspense
      fallback={
        <header className="masthead">
          <div className="shell masthead__inner">
            <div className="h-7 w-40 rounded-control skeleton" />
            <div className="hidden h-11 w-80 rounded-control skeleton lg:block" />
          </div>
        </header>
      }
    >
      <HeaderContent />
    </Suspense>
  );
}
