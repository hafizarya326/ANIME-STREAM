# Prioritas berikutnya

Usulan berdasarkan [kendala terakhir](PROGRESS.md). Verifikasi ulang sebelum mengubah kode.

## P1 | Akses katalog dan episode

- [ ] Uji ulang Otakudesu di lokal dan produksi untuk ongoing, pencarian dan detail. Cek `/browse` serta halaman lanjutan saat sumber utama gagal. Pastikan hasil sumber yang berhasil tetap tampil dan ID tetap sesuai sumbernya.
- [ ] Uji Blogger, Upbolt dan satu video langsung jika tersedia, di HP serta desktop. Catat apakah waktu video maju, tombol tab baru bekerja dan pesan kegagalan jelas. Hormati pembatasan penyedia.

## P2 | Keandalan rilis

- [ ] Verifikasi konfigurasi Git proyek Wajik dan alias produksi sebelum mengubah alur rilis. Periksa isi staging agar file lama tidak ikut terunggah.
- [ ] Tambahkan uji regresi untuk kegagalan sebagian sumber, duplikasi judul dan navigasi episode. Pisahkan bukti tes lokal dari hasil penyedia langsung.
- [ ] Perbarui README lama untuk nama YoruverseAnime, tiga workspace dan rujukan ke DEPLOY.md.

## P3 | Pemeriksaan tampilan

- [ ] Uji wordmark baru, pencarian, simpan/hapus watchlist, jadwal dan navigasi keyboard di layar sempit dan lebar. Periksa poster gagal muat serta judul panjang.
