# Deploy produksi dari root repo

Ketiga proyek menggunakan akun Vercel hafizarya326s-projects. Folder root repo tidak bisa langsung dijalankan sebagai satu aplikasi Vercel. Konfigurasi git.deploymentEnabled di root mencegah build otomatis dari folder yang salah. Deploy manual memakai folder terpisah di ../_production. Gunakan hanya untuk hasil staging, jangan taruh kredensial atau file lain di sana.

Jalankan di PowerShell dengan Node 24 dan akun Vercel yang sesuai. Pastikan tiap deployment berhasil sebelum lanjut. Perintah --env berlaku per deployment, jadi sertakan setiap kali deploy.

```powershell
npm.cmd ci
npm.cmd test --workspace apps/api
node stage.mjs wajik
npx.cmd vercel deploy ../_production/anime-wajik-hafiz326 --prod --yes
node stage.mjs api
npx.cmd vercel deploy ../_production/anime-api-hafiz326 --prod --yes --env UPSTREAM_API_BASE_URL=https://anime-wajik-hafiz326.vercel.app
node stage.mjs web
npx.cmd vercel deploy ../_production/anime-web-hafiz326 --prod --yes --env NEXT_PUBLIC_API_BASE_URL=https://anime-api-hafiz326.vercel.app/api/v1 --build-env NEXT_PUBLIC_API_BASE_URL=https://anime-api-hafiz326.vercel.app/api/v1
```

Cek beranda https://anime-web-hafiz326.vercel.app dan pencarian /?q=naruto. Uji pemutaran sampai waktu video bergerak. Jika server eksternal melarang iframe, gunakan tombol buka tab baru. Ketersediaan konten bergantung pada penyedia eksternal.

Source Wajik di apps/wajik berasal dari wajik45/wajik-anime-api dengan modifikasi lokal dan lisensi MIT yang disertakan.
