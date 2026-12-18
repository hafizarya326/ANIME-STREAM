"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronRight, SquarePlay } from "lucide-react";

export function CatalogNav({
  children,
  official,
  browse = false,
  status,
}: {
  children: ReactNode;
  official: ReactNode;
  browse?: boolean;
  status?: string;
}) {
  const [youtube, setYoutube] = useState(false);
  const showCatalog = () => setYoutube(false);
  return (
    <div className="catalog-view">
      <nav className="catalog-nav" aria-label="Pilihan katalog">
        {browse ? (
          <Link
            href="/browse"
            onClick={showCatalog}
            aria-current={!youtube && !status ? "page" : undefined}
          >
            Semua
          </Link>
        ) : (
          <button type="button" onClick={showCatalog} aria-pressed={!youtube}>
            Terbaru
          </button>
        )}
        <Link
          href="/browse?status=ongoing"
          onClick={showCatalog}
          aria-current={!youtube && status === "ongoing" ? "page" : undefined}
        >
          Ongoing
        </Link>
        {browse && (
          <Link
            href="/browse?status=completed"
            onClick={showCatalog}
            aria-current={
              !youtube && status === "completed" ? "page" : undefined
            }
          >
            Tamat
          </Link>
        )}
        <button
          type="button"
          onClick={() => setYoutube(true)}
          aria-pressed={youtube}
        >
          <SquarePlay size={18} aria-hidden="true" /> YouTube
        </button>
        {!browse && (
          <Link href="/browse" className="catalog-all">
            Jelajah <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
      <div hidden={youtube}>{children}</div>
      {youtube && <div className="official-grid">{official}</div>}
    </div>
  );
}
