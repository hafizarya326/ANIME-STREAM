# Konteks YoruverseAnime

Situs berbahasa Indonesia untuk menemukan anime, melihat jadwal dan menonton episode bersubtitel. Web, backend dan Wajik dihosting di Vercel agar tetap berjalan saat laptop mati. Katalog dan media bergantung pada penyedia eksternal.

## Peta repo dan aliran data

Monorepo npm workspaces, TypeScript, Node 24 untuk produksi. Jalankan perintah dari `ANIME-STREAM` di dalam workspace `D:\ANIME-STREAMING`.

| Lokasi | Tanggung jawab | Lokal | Produksi |
|---|---|---|---|
| `apps/web` | Next.js 14.2.35 App Router, React 18, Tailwind, Lucide, hls.js | 3000 | https://yoruverse-anime.vercel.app |
| `apps/api` | Express 4, Zod, Undici, node-cache. Backend untuk frontend (BFF) | 3002 | https://anime-api-hafiz326.vercel.app |
| `apps/wajik` | Express 4, Valibot, node-html-parser, sanitize-html. Pengambilan dan parsing data penyedia | 3001 | https://anime-wajik-hafiz326.vercel.app |

Web memanggil BFF lewat `apps/web/lib/api.ts`. BFF memvalidasi, menyimpan cache sementara dan menormalkan data Wajik lewat `apps/api/src/lib/upstreamClient.ts`. Wajik mengatur penyedia di `src/configs`, `routes`, `controllers`, `scrapers` dan `parsers`. Pemutar browser memakai URL media langsung atau iframe eksternal.

## Web dan API

- Episode resmi YouTube diambil oleh Next.js langsung dari feed Muse Indonesia dan Ani-One Indonesia. Lihat `apps/web/lib/official.ts` dan `components/OfficialEpisodes.tsx`. Revalidasi 900 detik saat ada permintaan, batas tunggu 4,5 detik per kanal. Jika gagal, `lib/official-backup.json` menyediakan metadata 18 Desember 2026 dengan label cadangan. Tidak ada kunci API. Feed hanya memuat unggahan terakhir.

- Tombol Ongoing membuka `/browse?status=ongoing`. Parameter status diteruskan lewat BFF ongoing ke Wajik Oploverz updates. Lendrive hanya masuk katalog ini sebagai Info & unduh, dengan prioritas di bawah sumber streaming. Status mengikuti penyedia, film dan live action dikecualikan. Pencarian utama tetap khusus sumber streaming.

- `apps/web/app` memuat beranda dan pencarian `/?q=...`, `/browse`, `/schedule`, `/anime/[animeId]` dan `/watch/[episodeId]`. Pertahankan `?source=...` saat berpindah halaman. Komponen ada di `components`, gambar pilihan editor di `public`.
- Beranda dan Jelajah tanpa filter memakai `lib/catalog.ts` dan `lib/unified.ts`. Setiap pemuatan meminta satu halaman Otakudesu dan hingga tiga halaman Oploverz dengan nomor halaman terpisah. BFF Oploverz ongoing memakai Wajik `/oploverz/updates?page=...` karena `/home` hanya menyediakan 10 rilis. Jelajah berfilter masih memakai Otakudesu. Jadwal memakai Lendrive dan Kuramanime untuk melengkapi data. BFF juga mengenal Nekokun. Samehadaku hanya terpasang di Wajik.
- Lihat [router BFF](../apps/api/src/routes/api.ts) untuk kontrak GET. Cek kesehatan di `/health` dan `/api/v1/health`. Di bawah `/api/v1/:source/` tersedia `ongoing?page=1`, `search?q=naruto`, `browse`, `genres`, `genre/:genreId`, `schedule`, `anime/:animeId`, `episode/:episodeId`, `server/:serverId` dan `diagnose`. Rute khusus mencakup `/api/v1/nekokun/episode` dan `/api/v1/kuramanime/routes`.

## Operasi dari root

- Instalasi bersih dengan `npm ci`. Terminal pertama menjalankan `npm run dev:upstream`, terminal kedua `npm run dev` untuk API dan web. Di PowerShell gunakan `npm.cmd` bila diperlukan.
- Web membaca `NEXT_PUBLIC_API_BASE_URL` dengan akhiran `/api/v1` saat build. API memakai `UPSTREAM_API_BASE_URL` ke root Wajik. Default lokal mengikuti port tabel. Contoh ada di masing-masing `.env.example` web dan API.
- BFF mendukung `PORT`, `UPSTREAM_TIMEOUT_MS` (10000), `CACHE_TTL_SECONDS` (60), `FALLBACK_SOURCE_ON_FORBIDDEN`, `UPSTREAM_DEFAULT_HEADERS_JSON` dan `UPSTREAM_SOURCE_HEADERS_JSON`. Cache per proses. `NODE_ENV` memengaruhi data debug. Kedua aplikasi Express melewati `listen` saat `VERCEL` aktif.
- Uji dengan `npm test --workspace apps/api` (termasuk jaringan), `npm run lint` (web), `npm run build` (API dan web) dan `npm run build --workspace apps/wajik` terpisah.
- Rilis mengikuti [DEPLOY.md](../DEPLOY.md) dan [stage.mjs](../stage.mjs). README masih memuat alur lama. Folder sejajar `../wajik-anime-api`, backup dan hasil staging bukan sumber aktif repo.
