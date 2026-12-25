# Rumah Jahit Aini - Tim Shift

Pemesanan jahitan online untuk pelanggan dan panel kelola untuk penjahit dan admin.

- Situs pelanggan: `index.html`
- Panel penjahit dan admin: `panel/index.html`
- Data awal (JSON lokal): `data/seed.json`. Perubahan disimpan di browser (localStorage).
- Panduan pasang dan hosting: `docs/PANDUAN.md`

Akun contoh (password semua `admin123`)

| Peran | Login |
| --- | --- |
| Admin | `admin` |
| Penjahit | `ratna`, `dina`, `suripa` |
| Pelanggan | nomor HP `081234567890` (Siti Aminah) |

## 1. Ringkasan Proyek
Usaha jahit skala rumah tangga seperti Rumah Jahit Aini di Pekanbaru kerap menghadapi pencatatan pesanan manual, kesulitan melacak status pengerjaan, riwayat ukuran dan pembayaran (DP/cicilan) yang tercecer, serta keterlambatan pengambilan jahitan oleh pelanggan. **Rumah Jahit Aini** hadir sebagai aplikasi web *frontend* terpadu yang menyatukan situs pemesanan pelanggan (`index.html`) dan panel pengelolaan operasional untuk penjahit maupun admin (`panel/index.html`) dalam satu antarmuka responsif bertema maroon.

Target pengguna aplikasi ini adalah pelanggan yang ingin memesan dan memantau progres jahitan dari rumah, penjahit yang mengelola pesanan harian beserta nota dan penagihan, serta admin/pemilik usaha yang mengawasi kinerja seluruh penjahit. Aplikasi berjalan sepenuhnya di sisi klien (*client-side*) menggunakan HTML5, CSS3, dan JavaScript tanpa memerlukan server database—data awal dimuat dari JSON lokal (`data/seed.json`) dan seluruh perubahan tersimpan langsung di `localStorage` browser sehingga mudah didemonstrasikan secara instan dan di-host di layanan statis.

## 2. Kategori Studi Kasus
**Kategori terpilih:** **A. Business & Enterprise Digitalization**

**Alasan kesesuaian:** Aplikasi ini mendigitalisasi alur inti bisnis jasa jahit dari ujung ke ujung—mulai dari katalog layanan dan model referensi, pemesanan daring beserta unggah foto referensi, pencatatan ukuran tubuh pelanggan, pengelolaan biaya tambahan dan pembayaran bertahap (DP, cicilan, pelunasan), pengoperan pesanan antar-penjahit (*handover*), pengingat pengambilan melalui WhatsApp, hingga rekapitulasi dan laporan pendapatan per hari, minggu, bulan, dan tahun.

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi ke fitur utama | Pelanggan, Penjahit, Admin | Menggunakan *hash routing* (`#/`) dengan bilah navigasi utama di situs pelanggan (`Beranda`, `Katalog Model`, `Pesan Jahitan`, `Pesanan Saya`) dan *sidebar* responsif (*offcanvas* di layar kecil) di panel staf. |
| 2 | Pencarian atau penyaringan data | Pelanggan, Penjahit, Admin | Pelanggan menyaring katalog model berdasarkan jenis layanan; penjahit menyaring pesanan berdasarkan status (`Menunggu`, `Proses`, `Selesai`, `Diambil`) serta mencari pelanggan berdasarkan nama/nomor HP; admin menyaring ulasan dan laporan berdasarkan penjahit serta bulan. |
| 3 | Pemesanan jahitan & katalog model | Pelanggan | Memilih penjahit, layanan, model dari katalog atau mengunggah foto referensi sendiri (dikompresi otomatis lewat Canvas browser), melihat estimasi harga, melacak status pesanan, detail ukuran, riwayat pembayaran, serta memberi ulasan dengan foto setelah pesanan selesai/diambil. |
| 4 | Manajemen pesanan, ukuran & transaksi | Penjahit | Mencatat pesanan baru/edit/hapus, 8 parameter ukuran tubuh (LD, LP, LPg, LB, PB, PL, LL, PR) plus catatan, biaya tambahan, pembayaran bertahap otomatis (DP/Cicilan/Pelunasan), cetak nota, ubah status berurutan, dan oper pesanan ke penjahit lain dengan catatan alasan. |
| 5 | Pengingat WhatsApp & notifikasi | Penjahit | Daftar pengingat otomatis bagi pesanan berstatus `Selesai` yang belum diambil (setelah 3 hari), pembuatan draf pesan sesuai jenis status menuju tautan WhatsApp (`wa.me`), riwayat pengiriman pengingat, serta lonceng notifikasi pesanan baru. |
| 6 | Data master (pelanggan, layanan, model) | Penjahit | Mengelola data pelanggan, jenis layanan beserta tarif/estimasi hari, dan foto model katalog referensi secara mandiri di sisi klien. |
| 7 | Manajemen penjahit, performa & laporan | Admin & Penjahit | Admin mengelola data dan akun penjahit serta memantau tabel kinerja dan distribusi bintang ulasan; laporan pendapatan interaktif menampilkan grafik batang per hari, minggu, bulan, dan tahun (beserta tombol cetak dan fitur *Atur ulang data demo*). |
| 8 | Autentikasi peran & keamanan demo | Pelanggan, Penjahit, Admin | Login berbasis peran dengan penyimpanan *hash* SHA-256 di sisi klien (khusus demonstrasi) serta pembatasan sementara setelah 5 kali percobaan login pelanggan yang gagal. |

## 4. Teknologi yang Digunakan
* **Teknologi frontend:** HTML5, CSS3 (desain kustom tema maroon di `assets/css/style.css` dengan dukungan cetak `@media print` dan `prefers-reduced-motion`), JavaScript (Vanilla ES6, SPA *hash routing*), **Bootstrap v5.3.3** (disimpan lokal), **Bootstrap Icons v1.11.3** (disimpan lokal), serta font **Poppins** (`400`, `500`, `600`, `700` format `.woff2`, disimpan lokal).
* **Sumber data:** Data simulasi JSON lokal (`data/seed.json` dengan cadangan `assets/js/seed.js` untuk mode `file://`), disalin dan disimpan di `localStorage` browser (kunci `jahit.data.v1`) serta `sessionStorage` untuk sesi panel staf.
* **Hosting:** GitHub Pages (deploy statis dari branch `main`, folder `/(root)`, dengan berkas `.nojekyll`).

## 5. Alur Pengguna
* **Alur Pelanggan:**
  1. Membuka beranda untuk melihat ringkasan layanan, daftar penjahit, rating, dan ulasan terbaru, lalu masuk ke **Katalog Model** untuk menyaring model berdasarkan layanan.
  2. Memilih model atau langsung menuju **Pesan Jahitan**; bila belum masuk, sistem mengarahkan ke halaman **Masuk / Daftar** dan mengembalikan pengguna ke formulir pesanan setelah autentikasi.
  3. Memilih penjahit, layanan, jumlah, model katalog (atau mengunggah foto referensi), serta catatan, lalu mengirim pesanan.
  4. Membuka **Pesanan Saya** untuk memantau progres status (`Menunggu` → `Proses` → `Selesai` → `Diambil`), melihat ukuran yang tercatat, riwayat pembayaran, riwayat oper penjahit, dan mengirimkan ulasan beserta foto setelah pesanan selesai.
* **Alur Penjahit:**
  1. Masuk melalui halaman `panel/` untuk melihat ringkasan dashboard, peringatan pesanan menunggu, dan pengingat pengambilan.
  2. Memproses pesanan masuk di menu **Pesanan** (ubah status, catat biaya tambahan, input pembayaran DP/cicilan/pelunasan, isi ukuran tubuh, cetak nota, atau oper ke penjahit lain bila diperlukan).
  3. Mengirimkan pengingat pelanggan lewat menu **Pengingat WA**, mengelola master **Pelanggan**, **Layanan Saya**, dan **Model Katalog**, serta memantau **Ulasan** dan **Laporan** miliknya.
* **Alur Admin:**
  1. Masuk melalui halaman `panel/` untuk melihat dashboard gabungan seluruh penjahit beserta grafik pendapatan per bulan.
  2. Mengelola daftar dan akun penjahit di menu **Penjahit**.
  3. Memantau performa dan distribusi rating seluruh penjahit di menu **Ulasan**, serta menganalisis dan mencetak rekapitulasi pendapatan harian, mingguan, bulanan, dan tahunan di menu **Laporan**.
