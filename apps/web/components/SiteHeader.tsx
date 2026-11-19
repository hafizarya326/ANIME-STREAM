"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CalendarClock, LayoutGrid, Home, Search, X } from "lucide-react";
import { SearchBar } from "./SearchBar";
import { SOURCES, pickSource } from "../lib/api";

function HeaderContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const activeSource = pickSource(searchParams.get("source"));
  const isHomeActive = pathname === "/";
  const isScheduleActive = pathname === "/schedule";
  const isBrowseActive = pathname === "/browse";

  const [searchOpen, setSearchOpen] = useState(false);

  // Close mobile search drawer on navigation or search submission
  useEffect(() => {
    setSearchOpen(false);
  }, [pathname, searchParams]);

  // Open mobile/tablet search drawer on "/" when desktop search is hidden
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
      <header className="sticky top-0 z-50 border-b border-line bg-ink/95 backdrop-blur-sm">
        <div className="page-shell flex h-14 md:h-16 items-center justify-between gap-3">
          {/* Bold Hanko Stamp + Wordmark */}
          <Link
            href={`/?source=${activeSource}`}
            className="group flex shrink-0 items-center gap-3"
          >
            <span
              className="grid h-9 w-9 place-items-center bg-accent font-jp text-lg text-ink -rotate-3 shadow-[3px_3px_0_0_#F2ECE0] transition-transform duration-150 group-hover:rotate-0"
              aria-hidden="true"
            >
              映
            </span>
            <span className="flex items-baseline gap-2">
              <span className="font-display text-xl sm:text-2xl uppercase tracking-wider text-paper transition-colors group-hover:text-accent">
                ANIME<span className="text-accent">/</span>STREAM
              </span>
              <span className="label-jp hidden text-[10px] text-muted sm:inline-block">
                放送中
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-xs font-extrabold uppercase tracking-[0.14em]"
          >
            <Link
              href={`/?source=${activeSource}`}
              className={`py-1 transition-colors ${
                isHomeActive
                  ? "border-b-2 border-accent text-paper"
                  : "text-muted hover:text-paper"
              }`}
            >
              Beranda
            </Link>
            <Link
              href={`/schedule?source=${activeSource}`}
              className={`py-1 transition-colors ${
                isScheduleActive
                  ? "border-b-2 border-accent text-paper"
                  : "text-muted hover:text-paper"
              }`}
            >
              Jadwal
            </Link>
            <Link
              href={`/browse?source=${activeSource}`}
              className={`py-1 transition-colors ${
                isBrowseActive
                  ? "border-b-2 border-accent text-paper"
                  : "text-muted hover:text-paper"
              }`}
            >
              Jelajah
            </Link>
          </nav>

          {/* Inline Desktop Search */}
          <div className="hidden lg:block flex-1 max-w-md">
            <SearchBar placeholder="Cari anime... (Jujutsu, One Piece, Solo)" />
          </div>

          {/* Right Controls: Compact Source Quick-Switch + Mobile Search Toggle */}
          <div className="flex items-center gap-2">
            <div
              className="hidden xl:flex h-10 items-stretch border border-line bg-ink-2 p-1"
              aria-label="Sumber cepat"
            >
              {SOURCES.map((source) => {
                const isActive = source.id === activeSource;
                return (
                  <Link
                    key={source.id}
                    href={`/?source=${source.id}`}
                    className={`inline-flex items-center px-2.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors ${
                      isActive
                        ? "bg-accent text-ink"
                        : "text-muted hover:text-paper"
                    }`}
                  >
                    {source.label}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Tutup pencarian" : "Cari anime"}
              aria-expanded={searchOpen}
              className="lg:hidden grid h-11 w-11 place-items-center border border-line bg-ink-2 text-paper transition-colors hover:border-accent hover:text-accent"
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Drawer for < lg */}
        {searchOpen && (
          <div className="lg:hidden border-t border-line bg-ink py-3">
            <div className="page-shell">
              <SearchBar
                autoFocus
                onEscape={() => setSearchOpen(false)}
                placeholder="Cari anime berdasarkan judul (misal: Naruto, Jujutsu)..."
              />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Thumb-Friendly Bottom Bar */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 grid grid-cols-4 border-t border-line bg-ink/95 backdrop-blur-sm"
      >
        <Link
          href={`/?source=${activeSource}`}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
            isHomeActive
              ? "border-t-2 border-accent text-accent"
              : "text-muted hover:text-paper"
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Beranda</span>
        </Link>
        <Link
          href={`/schedule?source=${activeSource}`}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
            isScheduleActive
              ? "border-t-2 border-accent text-accent"
              : "text-muted hover:text-paper"
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          <span>Jadwal</span>
        </Link>
        <Link
          href={`/browse?source=${activeSource}`}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
            isBrowseActive
              ? "border-t-2 border-accent text-accent"
              : "text-muted hover:text-paper"
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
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
          className={`flex min-h-[54px] flex-col items-center justify-center gap-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
            searchOpen
              ? "border-t-2 border-accent text-accent"
              : "text-muted hover:text-paper"
          }`}
        >
          <Search className="h-4 w-4" />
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
        <header className="sticky top-0 z-50 border-b border-line bg-ink">
          <div className="page-shell flex h-14 md:h-16 items-center justify-between gap-4">
            <div className="h-8 w-44 bg-ink-2 skeleton" />
            <div className="hidden lg:block h-10 w-80 bg-ink-2 skeleton" />
          </div>
        </header>
      }
    >
      <HeaderContent />
    </Suspense>
  );
}
