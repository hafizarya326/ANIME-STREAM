# Keputusan yang perlu dipertahankan

## Permintaan pengguna

- **Vercel sebagai satu-satunya hosting aplikasi.** Tiga layanan harus dapat berjalan saat laptop mati. Media pihak ketiga tetap bergantung pada penyedia.
- **YoruverseAnime** adalah ejaan publik sejak `85d3235`. Gunakan konsisten di antarmuka, label aksesibel dan metadata. Penggantian nama tidak mencakup identitas repo atau penyimpanan.

## Pilihan implementasi saat ini

- **Episode resmi YouTube terpisah dari hasil katalog.** Tanggal unggah bukan bukti seri masih ongoing. Kelompokkan judul dan musim yang sama, pertahankan versi audio dan kanal, cocokkan detail hanya bila nama ternormalisasi sama. Embed hanya dibuat setelah klik. Sediakan tautan resmi ke video terpilih karena izin wilayah atau embed dapat berubah.

- **Tiga proyek Vercel, satu repo.** Web dan dua layanan Express membutuhkan entrypoint berbeda. `vercel.json` root menonaktifkan deployment Git untuk menghindari build dari root yang salah. Push saja tidak merilis aplikasi.
- **Staging manual Windows.** `stage.mjs` menyalin web atau hasil kompilasi Express ke `../_production/anime-<service>-hafiz326`. Direktori web tetap memakai nama staging lama. Opsi env CLI berlaku per deployment. Ikuti [panduan rilis](../DEPLOY.md) dan cek alias aktual. Skrip tidak membersihkan file lama.
- **Wajik berada di workspace dengan lisensi MIT asli.** esbuild mengemas sanitize-html ke CommonJS saat staging untuk mengatasi kegagalan modul htmlparser2 di Vercel. Uji runtime setelah upgrade karena build pernah sukses ketika fungsi masih gagal.
- **BFF menyatukan sumber.** Pertahankan validasi URL publik, daftar host yang diizinkan dan pemeriksaan redirect saat mengekstrak media. Jangan menganggap setiap entri katalog bisa diputar. Gunakan opsi pemutar yang tersedia dan jelaskan kegagalan.
- **Watchlist lokal.** `Watchlist.tsx` memakai localStorage dengan kunci `anime-stream:saved`. Mengganti kunci tanpa migrasi menghilangkan akses ke daftar lama. Data terpisah per browser dan origin, termasuk antaralias domain.
