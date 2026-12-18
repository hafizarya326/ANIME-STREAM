import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export function CatalogNav({
  children,
  browse = false,
  status,
}: {
  children: ReactNode;
  browse?: boolean;
  status?: string;
}) {
  return (
    <div className="catalog-view">
      <nav className="catalog-nav" aria-label="Pilihan katalog">
        {browse ? (
          <Link href="/browse" aria-current={!status ? "page" : undefined}>Semua</Link>
        ) : (
          <span aria-current="page">Terbaru</span>
        )}
        <Link href="/browse?status=ongoing" aria-current={status === "ongoing" ? "page" : undefined}>
          Ongoing
        </Link>
        {browse ? (
          <Link href="/browse?status=completed" aria-current={status === "completed" ? "page" : undefined}>
            Tamat
          </Link>
        ) : (
          <Link href="/browse" className="catalog-all">
            Jelajah <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
      {children}
    </div>
  );
}
