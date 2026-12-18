# YoruverseAnime | Panduan Codex

Instruksi ini berlaku dari root repo `ANIME-STREAM`. Gunakan bahasa Indonesia untuk komunikasi dan dokumentasi proyek.

## Awal setiap sesi

1. Baca file ini dan seluruh memori yang relevan. Selalu mulai dengan [konteks](docs/PROJECT_CONTEXT.md), [progres](docs/PROGRESS.md), [prioritas](docs/TODO.md) dan [keputusan](docs/DECISIONS.md). Baca [sistem desain](docs/DESIGN_SYSTEM.md) sebelum menyentuh UI atau merek, serta [DEPLOY.md](DEPLOY.md) untuk rilis.
2. Jalankan `git status -sb`, `git log -5 --oneline`, `git diff --stat` dan `git diff --cached --stat`. Periksa diff terkait dan instruksi lokal di folder sasaran. Lindungi perubahan pengguna, termasuk file belum terlacak.
3. Cocokkan catatan dengan kode, konfigurasi dan permintaan terbaru. Jangan mengulang pekerjaan selesai. Pertahankan keputusan dan preferensi desain yang disepakati. Jika bukti berubah, catat perbedaan dan alasannya.

## Saat bekerja

- Batasi perubahan sesuai tugas. Untuk tugas dokumentasi ini, jangan ubah source aplikasi, dependensi, konfigurasi atau deployment. Saat memperbarui AGENTS.md, pertahankan instruksi yang ada dan gabungkan aturan serupa tanpa duplikasi.
- Ikuti gaya TypeScript dan pola workspace terkait. Jaga kontrak tipe web dan BFF, parameter sumber serta ID episode. Validasi input di batas API. Jangan longgarkan pemeriksaan tujuan jaringan untuk mengatasi sumber gagal.
- Gunakan npm dari root. Uji sesuai dampak memakai perintah di konteks. Tugas dokumentasi cukup memeriksa fakta, tautan, diff dan cakupan file. Jangan anggap build, push dan deploy sebagai satu langkah.
- Jangan simpan API key, token, password, isi file env privat atau rahasia lain dalam dokumentasi. Catat nama variabel saja. Jangan mengarang hasil. Tandai hal yang belum terverifikasi.

## Sebelum mengakhiri sesi

Perbarui memori setelah perubahan signifikan. Catat tanggal, progres, file yang diubah, bukti uji, kendala dan langkah berikutnya di PROGRESS. Sinkronkan TODO, keputusan, konteks dan desain bila terdampak. Untuk sesi baca saja, sampaikan hasil di ringkasan tanpa memaksakan perubahan file. Ringkas catatan usang dan tautkan sumber acuan. Periksa kembali status Git dan laporkan yang belum diuji atau belum dirilis.
