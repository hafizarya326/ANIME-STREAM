# Kondisi terakhir | 18 Desember 2026

## Perapian beranda dan Jelajah

- Frontend dirilis ke Vercel. Perubahan di CatalogNav, SiteHeader, app/page.tsx, app/browse/page.tsx dan styles/discovery.css. Hero HP lebih pendek. Filter status sekali ketuk dan tab YouTube terpisah dari poster.
- Chrome produksi 320, 390, 391 dan 1366 px tanpa luapan navigasi. Beranda 30 kartu, Ongoing 43, YouTube 9 seri. Setelah muat 60 kartu, buka YouTube, buka dan tutup pemutar lalu kembali ke Terbaru, 60 kartu tetap tersedia. TypeScript, lint dan 5 tes web lulus. Belum diuji di perangkat fisik. Lanjutkan cek filter Tamat sesuai TODO.

## Rilis episode resmi YouTube

- Deploy web produksi untuk beranda, Ongoing, pencarian dan detail seri. File di apps/web meliputi tiga page.tsx, OfficialEpisodes, OfficialShelf, lib/official.ts, official-backup.json, styles/discovery.css, test/official.test.ts dan package.json. Lockfile root diperbarui.
- Kedua feed aktif. Chrome 390 px di produksi memverifikasi waktu maju untuk 23/23 unggahan dari 9 seri, termasuk perpindahan episode. Sampel desktop Muse juga lulus. Pencarian Kubo dan Tensura sesuai. TypeScript, lint dan 5 tes web lulus dengan `node --import tsx --test apps/web/test/*.test.ts` untuk tes.
- Uji hanya awal video, bukan durasi penuh. Belum diuji di HP fisik atau semua wilayah. Lanjutkan verifikasi saat feed berganti dan cek metadata cadangan sesuai TODO.

## Rilis Ongoing

- Filter lama bernilai kosong. Diperbaiki di controller Oploverz, router API, web lib api/catalog/unified, halaman beranda, browse, detail, watch, komponen AnimeListWithLoadMore dan EpisodeList serta tes katalog. Ketiga layanan dirilis ke Vercel.
- Chrome 390 px tanpa gambar, beranda 30, Ongoing 43 → 59 → 74 → 86 tautan unik (24 Oploverz dan 62 Lendrive berlabel Info & unduh). Sampel detail kedua sumber menampilkan episode. Satu halaman Lendrive menampilkan 20 tautan unduh. Tidak menguji isi unduhan atau playback. TypeScript, 72 tes API dan 3 tes katalog lulus.
- Otakudesu masih 403 di produksi. Status mengikuti penyedia dan bisa terlambat diperbarui. Berikutnya cek judul yang belum tersedia dan filter lain.

## Rilis katalog setelah 85d3235

- Otakudesu ongoing halaman 1–2 memberi 25 judul per halaman lokal tetapi 403 di produksi. Browse tanpa filter juga 403. Oploverz sebelumnya selalu mengulang 10 judul.
- Ketiga layanan dirilis ulang. Perubahan di controller dan router Oploverz Wajik, `apps/api/src/routes/api.ts`, halaman web beranda dan browse, `AnimeListWithLoadMore.tsx`, `lib/catalog.ts` serta `test/catalog.test.ts`.
- Chrome produksi dengan unduhan gambar dinonaktifkan untuk menghitung kartu. Beranda 30 hingga 452 tautan unik setelah 15 klik, tombol hilang di akhir. Jelajah 390 px dari 30 ke 60. Detail To Be Hero X menampilkan 26 tautan watch. Playback tidak diuji ulang.
- TypeScript, 72 tes API dan 2 tes katalog lulus. Jalankan `node --import tsx --test apps/web/test/catalog.test.ts` dari root. Lanjutkan pengujian filter dan pemutar di TODO.

## Selesai

- `a067d5b` mengintegrasikan Wajik, katalog, pilihan editor, watchlist, perubahan backend dan staging tiga layanan Vercel. Build web dan API serta 72 tes backend lulus pada sesi implementasi. Wajik berhasil dibangun saat staging.
- `85d3235` mengubah nama publik menjadi **YoruverseAnime** di header, footer, judul dan metadata, lalu frontend dirilis. Nama repo dan kunci penyimpanan lama dipertahankan.
- Uji produksi sebelumnya di Chrome menemukan 11 tautan anime di beranda dan 11 pada pencarian Naruto. Oploverz mengirim detail dan episode. Video Blogger untuk Sasaki to Pii-chan S2 episode 11 maju sekitar 1,3 detik. Ini sampel singkat sebelum pergantian nama.

## Kendala terbuka

- Otakudesu masih menolak sebagian permintaan Vercel. Detail dan filter yang bergantung padanya tetap berisiko. Kuramanime ongoing pernah 404 dan Nekokun mengirim daftar kosong.
- Upbolt menolak iframe pada Tensei shitara Ken deshita S2 episode 12. Tombol buka tab baru tersedia, keberhasilan pemutaran eksternal belum terverifikasi.
- Status koneksi Git di dasbor Wajik belum dikonfirmasi setelah permintaan pemutusan membutuhkan konfirmasi. Konfigurasi root menonaktifkan deployment Git.
