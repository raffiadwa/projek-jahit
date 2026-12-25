# Panduan - Rumah Jahit Aini (Frontend HTML5, CSS3, JavaScript)

## 1. Struktur folder

```
jahit-uas-frontend/
├── index.html            situs pelanggan (beranda, katalog, pesan, pesanan saya, masuk, daftar)
├── panel/index.html      panel penjahit dan admin
├── data/seed.json        data awal (JSON lokal)
├── assets/
│   ├── css/              style.css (tema maroon), Bootstrap, ikon
│   ├── js/               core.js (data dan logika), customer.js, panel*.js, seed.js
│   ├── fonts/            Poppins
│   └── img/              favicon dan foto model katalog
├── 404.html, robots.txt, .htaccess (opsional), .nojekyll
└── docs/
```

Halaman berpindah lewat alamat hash (`#/katalog`, `#/pesanan`, dan seterusnya), jadi tidak butuh pengaturan rewrite di server.

## 2. Menjalankan di komputer

- **Langsung**: buka `index.html` dengan browser. Data awal dimuat dari `assets/js/seed.js`.
- **Lewat server lokal** (disarankan): jalankan `python -m http.server 8000` di folder ini, lalu buka `http://localhost:8000/`. Data awal dimuat dari `data/seed.json`.

## 3. Hosting (hosting statis)

Isi folder `jahit-uas-frontend` diunggah **langsung ke folder utama web** sehingga `index.html` berada di akar:

- **InfinityFree**: unggah ke folder `htdocs` lewat File Manager atau FTP, sehingga hasilnya `htdocs/index.html`, `htdocs/panel/index.html`, dan seterusnya. Jangan membiarkan semuanya masuk ke dalam folder lain di dalam `htdocs`, kecuali Anda membuka alamat folder itu. Tidak perlu membuat database.
- **cPanel / hosting biasa**: unggah ke `public_html` (atau subfolder).
- **GitHub Pages / Netlify / Vercel / Cloudflare Pages**: unggah folder apa adanya, tidak perlu build.

Bila muncul **403 Forbidden**: (1) pastikan `index.html` ada langsung di folder utama web, (2) hapus file `.htaccess` lalu muat ulang halaman (file itu opsional), (3) tunggu beberapa menit setelah domain baru dibuat.

## 4. Cara kerja data

Data awal ada di `data/seed.json`. Saat halaman pertama dibuka, data disalin ke localStorage browser (kunci `jahit.data.v1`), lalu semua perubahan disimpan di sana: pesanan, pelanggan, pembayaran, ulasan, dan foto (foto dikecilkan otomatis).

Karena tidak ada server:

- Data tersimpan **per browser dan per perangkat**. Pesanan yang dibuat pelanggan di HP tidak muncul di panel penjahit pada perangkat lain. Untuk demo, buka situs pelanggan dan panel di browser yang sama (tab berbeda): pesanan baru langsung memunculkan notifikasi di panel.
- Password disimpan sebagai hash SHA-256 di browser. Cukup untuk demo, tetapi **bukan pengamanan sungguhan**.
- Menu akun di panel punya **Atur ulang data demo** untuk mengembalikan data ke kondisi awal.
- Untuk mengubah data awal, edit `data/seed.json` lalu buat ulang `assets/js/seed.js`:
  `node -e "const fs=require('fs');fs.writeFileSync('assets/js/seed.js','window.SEED_DATA = '+JSON.stringify(JSON.parse(fs.readFileSync('data/seed.json')))+';\n')"`
  Tanggal di JSON memakai penanda `@-5` (5 hari sebelum hari ini).

## 5. Fitur

Pelanggan: daftar dan masuk, beranda dengan daftar penjahit dan layanan, katalog model, pesan jahitan (pilih penjahit, layanan, model atau kirim foto), daftar pesanan dan detail (status, ukuran, pembayaran), ulasan dengan foto.

Penjahit: dashboard, pesanan (filter status, ubah status, bayar, biaya tambahan, edit, oper, hapus), nota dan cetak, pengingat WhatsApp, pelanggan, layanan, model katalog, ulasan, laporan.

Admin: dashboard seluruh penjahit, kelola penjahit dan akun, ulasan dan performa penjahit, laporan semua penjahit (grafik per hari, minggu, bulan, tahun).
