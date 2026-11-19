import Link from "next/link";
import { Home, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="page-shell py-12 md:py-16">
      <div className="panel relative overflow-hidden p-8 sm:p-14 text-center">
        <div className="speedlines pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center">
          <span className="tag label-jp -rotate-3 bg-accent text-ink shadow-sticker-paper mb-4">
            ページ不明
          </span>

          <div
            className="outline-num text-[7rem] sm:text-[10rem] select-none"
            aria-hidden="true"
          >
            404
          </div>

          <h1 className="title-poster mt-2 text-3xl sm:text-5xl text-paper">
            Halaman Tidak Ditemukan
          </h1>

          <p className="mt-3 text-sm text-muted leading-relaxed">
            Halaman, anime, atau episode yang kamu tuju tidak ditemukan atau URL mungkin telah kedaluwarsa.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/" className="btn btn-primary">
              <Home className="h-4 w-4" />
              <span>Kembali ke Beranda</span>
            </Link>
            <Link href="/browse" className="btn btn-ghost">
              <Compass className="h-4 w-4" />
              <span>Jelajah Anime</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
