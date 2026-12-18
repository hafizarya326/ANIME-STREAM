import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__mast">
          <div className="space-y-3">
            <div className="footer__wordmark">YoruverseAnime</div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Platform streaming anime subtitle Indonesia dengan pemutar langsung
              dan jadwal rilis mingguan dalam zona waktu WIB.
            </p>
          </div>

          <nav aria-label="Tautan footer" className="footer__links">
            <Link href="/">Beranda</Link>
            <Link href="/schedule">Jadwal</Link>
            <Link href="/browse">Jelajah</Link>
            <Link href="/browse?status=completed">Anime tamat</Link>
          </nav>
        </div>

        <div className="footer__colophon">
          <p>© {new Date().getFullYear()} YoruverseAnime. Katalog terkurasi otomatis untuk pemutaran langsung.</p>
          <p>Pintasan pemutar: Space, F, M</p>
        </div>
      </div>
    </footer>
  );
}
