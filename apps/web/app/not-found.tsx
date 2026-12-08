import Link from "next/link";
import { Home, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="shell py-16">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <span
          className="figure text-[7rem] leading-none text-paper-3 sm:text-[9rem]"
          aria-hidden="true"
        >
          404
        </span>

        <h1 className="mt-4">Halaman tidak ditemukan</h1>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Halaman, anime, atau episode yang kamu tuju tidak tersedia atau tautannya
          sudah berubah.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke beranda</span>
          </Link>
          <Link href="/browse" className="btn btn-ghost">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Jelajah katalog</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
