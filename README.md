# Sistem Informasi Pemesanan dan Pengelolaan Jahitan Berbasis Web (Rumah Jahit Aini)

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** A — Business & Enterprise Digitalization

**Tim:** Shift

**Perguruan Tinggi:** Universitas Islam Negeri Sultan Syarif Kasim Riau (Program Studi Sistem Informasi)

**Status proyek:** Siap dinilai

Pemesanan jahitan online untuk pelanggan dan panel kelola untuk penjahit dan admin.

Akun contoh (password semua `admin123`)

| Peran | Login |
| --- | --- |
| Admin | `admin` |
| Penjahit | `ratna`, `dina`, `suripa` |
| Pelanggan | nomor HP `081234567890` (Siti Aminah) |


## 1. Ringkasan Proyek

Pencatatan pesanan jahit secara manual membuat nota mudah hilang, biaya salah hitung, ukuran badan tercecer, beban penjahit sulit diatur, dan status jahitan tidak terpantau. **Rumah Jahit Aini**, dengan tiga penjahit (**Ratna**, **Dina**, dan **Suripa Aini**) yang melayani kebaya, gamis, seragam, dan permak, didigitalisasi melalui situs pelanggan (`index.html`) dan panel pengelolaan (`panel/index.html`) berbasis web.

Aplikasi ini menyatukan alur pemesanan daring, pencatatan ukuran badan, biaya tambahan, pembayaran bertahap (DP, cicilan, pelunasan), pelacakan progres, pengoperan tugas antar-penjahit, pengingat pengambilan via WhatsApp, serta laporan pendapatan dalam satu struktur data terintegrasi. Dengan antarmuka responsif bertema maroon, pelanggan dapat memesan dan memantau jahitan dari rumah, sementara penjahit dan admin dapat mengelola operasional secara rapi dan terukur.

## 2. Kategori Studi Kasus

**Kategori terpilih:** **A. Business & Enterprise Digitalization**

**Alasan kesesuaian:** Karya ini mendigitalisasi proses bisnis utama jasa jahit secara menyeluruh—mulai dari katalog layanan dan model referensi, transaksi pemesanan dan pembayaran bertahap, pencatatan spesifikasi ukuran pelanggan, distribusi beban kerja antar-penjahit, penagihan dan pengingat pelanggan melalui WhatsApp, hingga rekapitulasi laporan pendapatan.

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi ke fitur utama | Pelanggan, Penjahit, Admin | *Hash routing* (`#/`) dengan menu utama pelanggan (`Beranda`, `Katalog Model`, `Pesan Jahitan`, `Pesanan Saya`) dan *sidebar* responsif (*offcanvas* di layar kecil) pada panel staf. |
| 2 | Pencarian atau penyaringan data | Pelanggan, Penjahit, Admin | Pelanggan menyaring katalog model berdasarkan jenis layanan; penjahit menyaring pesanan berdasarkan status (`Menunggu`, `Proses`, `Selesai`, `Diambil`) serta mencari pelanggan berdasarkan nama/nomor HP; admin menyaring ulasan dan laporan berdasarkan penjahit serta bulan. |
| 3 | Pemesanan online & pelacakan | Pelanggan | Melihat layanan, harga, rating penjahit, dan katalog model; membuat pesanan dengan memilih penjahit, layanan, model katalog, atau mengunggah foto referensi; melacak progres pengerjaan, rincian ukuran, pembayaran, dan riwayat oper; serta memberi ulasan dengan foto setelah pesanan selesai/diambil. |
| 4 | Pengelolaan pesanan, ukuran & pembayaran | Penjahit | Menambah/mengubah/menghapus pesanan, mencatat 8 parameter ukuran badan (LD, LP, LPg, LB, PB, PL, LL, PR) dan catatan, menambah biaya tambahan, mencatat pembayaran bertahap otomatis (DP, Cicilan, Pelunasan), mencetak nota, memperbarui status pengerjaan, dan mengoper pesanan aktif ke penjahit lain disertai alasan. |
| 5 | Pengingat WhatsApp & notifikasi | Penjahit | Menandai pesanan berstatus `Selesai` yang belum diambil selama 3 hari atau lebih, menyusun draf pesan otomatis melalui tautan `wa.me` (dapat disunting sebelum dikirim), mencatat riwayat pengingat, serta menampilkan lonceng notifikasi pesanan baru. |
| 6 | Data master (CRUD) | Penjahit, Admin | Penjahit mengelola data pelanggan, jenis layanan beserta harga/estimasi hari, dan foto model katalog; admin mengelola data dan akun penjahit. |
| 7 | Dashboard kinerja, ulasan & laporan | Admin, Penjahit | Dashboard menampilkan ringkasan statistik dan peringatan pesanan; menu ulasan menampilkan performa dan distribusi bintang penjahit; menu laporan menyajikan jumlah pesanan, total tagihan, uang masuk, rekap per layanan, rekap setahun, serta grafik pendapatan (per hari, minggu, bulan, tahun) yang siap cetak. |
| 8 | Autentikasi peran & reset data demo | Pelanggan, Penjahit, Admin | Akses login berbasis peran dengan *hash* SHA-256 di sisi klien (khusus simulasi) serta menu **Atur ulang data demo** di panel untuk mengembalikan data awal. |

## 4. Teknologi yang Digunakan

- **Teknologi frontend:** HTML5, CSS3 (tema maroon kustom `assets/css/style.css` dengan dukungan `@media print`, `:focus-visible`, *skip link*, dan `prefers-reduced-motion`), JavaScript Vanilla (SPA *hash routing*), **Bootstrap v5.3.3** (lokal), **Bootstrap Icons v1.11.3** (lokal), serta font **Poppins** bobot 400–700 format `.woff2` (lokal).
- **Sumber data:** Data simulasi JSON lokal (`data/seed.json` dan cadangan `assets/js/seed.js`) dengan 13 struktur tabel/koleksi (`penjahit`, `users`, `pelanggan`, `layanan`, `model_referensi`, `pesanan`, `biaya_tambahan`, `pembayaran`, `oper_pesanan`, `ukuran_pesanan`, `pengingat_wa`, `riwayat_status`, `ulasan`) yang berpusat pada `pesanan`. Seluruh perubahan disimpan di `localStorage` browser (kunci `jahit.data.v1`) dan sesi staf di `sessionStorage`.
- **Integrasi & perancangan:** Pengingat pelanggan memanfaatkan tautan `wa.me` (admin tetap menekan tombol kirim di WhatsApp; belum terhubung ke pembayaran online). Perancangan sistem dimodelkan menggunakan diagram *use case*, *activity*, *sequence*, dan *class*.
- **Hosting:** GitHub Pages (deploy statis dari branch `main`, folder `/(root)`, dengan berkas `.nojekyll`).

> *Catatan arsitektur:* Dokumen ringkasan PDF menjelaskan rancangan arsitektur *full-stack* menggunakan PHP 8 (`mysqli`) dan basis data MySQL/MariaDB (`jahit_db`, 13 tabel) pada XAMPP. Versi yang di-deploy pada repositori dan GitHub Pages ini adalah implementasi *frontend* statis tanpa server yang menyimulasikan seluruh struktur data dan alur utamanya langsung di browser.

## 5. Alur Pengguna

- **Alur pelanggan:** Melihat layanan, rating penjahit, dan katalog model → masuk atau daftar akun pelanggan → mengisi formulir pesan jahitan (pilih penjahit, layanan, jumlah, model katalog atau foto referensi, dan catatan) → menerima nomor pesanan berstatus `Menunggu` → memantau progres, ukuran, pembayaran, dan riwayat oper di menu **Pesanan Saya** → memberikan satu ulasan (disertai foto opsional) setelah pesanan berstatus `Selesai` atau `Diambil`.
- **Alur penjahit:** Login melalui halaman `panel/` → memeriksa dashboard dan notifikasi pesanan baru → mencatat ukuran badan dan pembayaran DP → memperbarui status pengerjaan (`Menunggu` → `Proses` → `Selesai` → `Diambil`) → menambahkan biaya tambahan atau mengoper pesanan aktif ke penjahit lain bila perlu → mencatat pelunasan dan mencetak nota → mengirim pengingat WhatsApp → mengelola data master serta meninjau ulasan dan laporan pribadi.
- **Alur admin:** Login melalui halaman `panel/` → melihat dashboard gabungan seluruh penjahit beserta grafik pendapatan bulanan → mengelola data dan akun penjahit → memantau performa dan distribusi rating di menu **Ulasan** → meninjau dan mencetak laporan gabungan di menu **Laporan**.
- **Aturan bisnis utama:** Satu pesanan memuat satu jenis layanan; pembayaran tidak boleh melebihi sisa tagihan; oper pesanan hanya berlaku untuk pesanan aktif (`Menunggu`/`Proses`) ke penjahit yang berbeda disertai alasan; status `Selesai` selama 3 hari atau lebih otomatis muncul pada daftar pengingat WhatsApp.

## 6. Menjalankan Karya

Aplikasi ini berjalan sepenuhnya di sisi klien tanpa instalasi dependensi (`npm install`) maupun server database.

- **Membuka langsung:** Buka `index.html` (situs pelanggan) atau `panel/index.html` (panel penjahit & admin) di browser modern. Data awal otomatis dimuat dari `assets/js/seed.js`.
- **Menjalankan lewat server lokal (disarankan):** Pastikan **Python 3** terpasang, lalu jalankan perintah berikut pada direktori utama repositori:
  ```bash
  python -m http.server 8000
