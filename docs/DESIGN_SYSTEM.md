# Sistem desain YoruverseAnime

Pertahankan identitas katalog gelap dengan poster dan ilustrasi anime sebagai fokus. Panduan ini merangkum implementasi yang ada. Acuan utama adalah [layout](../apps/web/app/layout.tsx), [globals.css](../apps/web/styles/globals.css) lalu [discovery.css](../apps/web/styles/discovery.css) yang dimuat terakhir.

## Identitas dan token

- Wordmark **YoruverseAnime** tanpa spasi. Pertahankan simbol putar, bagian Yoruverse terang dan Anime merah muda. Warna teks Anime serta navigasi aktif `#ff4167`.
- Latar `--color-paper` #0b0c11, permukaan `--color-paper-2` #171820, aksen #ec204b, hover #c9163a, teks aksen #ff5376. Gunakan token ink, muted, focus dan error yang ada. Periksa cakupan tema pemutar sebelum mengganti token global.
- Font efektif body dan display di root memakai Segoe UI, Arial, sans-serif. Layout juga memuat Shippori Mincho B1 dan Zen Kaku Gothic New, tetapi discovery menimpa variabel dasar. Judul hero tebal 700, 38–76 px di desktop dan 27–42 px di layar kecil.

## Komposisi dan perilaku

- CatalogNav menempatkan poster tepat setelah hero. Di beranda dan Jelajah, tab YouTube membuka grid thumbnail 16:9 dengan 2 kolom di HP, 3 mulai 701 px dan 4 mulai 1024 px. Pencarian dan detail tetap memakai baris horizontal OfficialShelf. Dialog memuat pemutar, tautan ke YouTube, daftar episode dan tombol tutup. Hapus iframe saat dialog ditutup.

- Gunakan SiteHeader, SearchBar, HeroSection, AnimeCard, Watchlist, EpisodeList dan VideoPlayer. Pertahankan pencarian dengan pintasan `/`, fokus keyboard, label tombol ikon, status tersimpan dan jalan keluar saat embed gagal.
- Hero memakai gambar dengan lapisan gelap untuk keterbacaan, judul, fakta singkat, aksi pilih episode dan simpan. Poster berasio lebar/tinggi 0,71 dengan radius 15 px dan informasi episode di kiri bawah.
- Grid poster mulai 2 kolom, 3 pada 640 px, 4 pada 1024 px, 6 mulai 1100 px mengikuti override discovery. Pada lebar hingga 700 px, tinggi header berubah dari 76 ke 64 px, wordmark dari 23 ke 19 px dan konten hero berada di bawah gambar.

## Anti-AI slop

- Utamakan judul, poster, episode dan tindakan nyata. Hindari statistik rekaan, klaim semua video aktif, slogan generik dan label berulang.
- Jangan menumpuk kartu di dalam kartu, menambah gradien neon, efek kaca menyeluruh, emoji dekoratif atau animasi tanpa fungsi. Gunakan ikon Lucide dan pola jarak yang sudah ada.
- Tulis pesan Indonesia yang spesifik untuk memuat, kosong dan gagal. Uji kontras, fokus, preferensi gerak terbatas, judul panjang dan kontrol sentuh. Pastikan tidak ada gulir horizontal yang tidak disengaja.
