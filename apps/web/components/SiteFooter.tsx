import { Camera, Code2, UserRound } from "lucide-react";
import Link from "next/link";

const externalLinks = [
  { label: "GitHub", href: "https://github.com/hafizarya326", icon: UserRound },
  { label: "Source Code", href: "https://github.com/hafizarya326/ANIME-STREAM", icon: Code2 },
  { label: "Instagram", href: "https://instagram.com/hafizpratama326", icon: Camera },
];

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
            <nav aria-label="Profil dan kode sumber" className="footer__links">
              {externalLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2"
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                  <span className="sr-only"> (buka di tab baru)</span>
                </a>
              ))}
            </nav>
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
