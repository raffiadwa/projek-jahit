-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 22 Des 2026 pada 15.11
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `jahit_db`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `biaya_tambahan`
--

CREATE TABLE `biaya_tambahan` (
  `id_biaya` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `keterangan` varchar(150) NOT NULL,
  `jumlah` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `biaya_tambahan`
--

INSERT INTO `biaya_tambahan` (`id_biaya`, `id_pesanan`, `keterangan`, `jumlah`) VALUES
(1, 1, 'Tambah payet di bagian dada', 50000),
(2, 3, 'Tambah furing', 25000);

-- --------------------------------------------------------

--
-- Struktur dari tabel `layanan`
--

CREATE TABLE `layanan` (
  `id_layanan` int(11) NOT NULL,
  `nama_layanan` varchar(100) NOT NULL,
  `harga` int(11) NOT NULL,
  `estimasi_hari` int(11) NOT NULL DEFAULT 3,
  `id_penjahit` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `layanan`
--

INSERT INTO `layanan` (`id_layanan`, `nama_layanan`, `harga`, `estimasi_hari`, `id_penjahit`) VALUES
(1, 'Jahit Kebaya', 350000, 7, 1),
(2, 'Jahit Gamis', 250000, 5, 2),
(3, 'Jahit Seragam', 150000, 5, 3),
(4, 'Permak Celana', 30000, 2, 1),
(5, 'Kecilkan Baju', 40000, 2, 2),
(6, 'Pasang Resleting', 25000, 1, 3);

-- --------------------------------------------------------

--
-- Struktur dari tabel `model_referensi`
--

CREATE TABLE `model_referensi` (
  `id_model` int(11) NOT NULL,
  `id_layanan` int(11) NOT NULL,
  `judul` varchar(100) NOT NULL,
  `gambar` varchar(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `model_referensi`
--

INSERT INTO `model_referensi` (`id_model`, `id_layanan`, `judul`, `gambar`) VALUES
(1, 1, 'Kebaya Brokat Klasik', 'model_20261222141810_1e9630.png'),
(2, 1, 'Kebaya Kutubaru', 'model_20261222141823_8057b3.jpg'),
(3, 1, 'Kebaya Modern', 'model_20261222141838_fa24cd.jpg'),
(4, 2, 'Gamis Polos Simple', 'model_20261222141918_f817a1.webp'),
(5, 2, 'Gamis Brokat Pesta', 'model_20261222141935_addc02.jpg'),
(6, 2, 'Gamis Syari', 'model_20261222141948_792459.jpg'),
(7, 3, 'Seragam Sekolah', 'model_20261222142315_c0085f.png'),
(8, 3, 'Seragam Kerja', 'model_20261222142131_66bfbc.jpg'),
(9, 3, 'Pakaian Dinas Harian (PDH)', 'model_20261222142608_68666c.webp');

-- --------------------------------------------------------

--
-- Struktur dari tabel `oper_pesanan`
--

CREATE TABLE `oper_pesanan` (
  `id_oper` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `dari_penjahit` int(11) NOT NULL,
  `ke_penjahit` int(11) NOT NULL,
  `tgl_oper` date NOT NULL,
  `alasan` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `oper_pesanan`
--

INSERT INTO `oper_pesanan` (`id_oper`, `id_pesanan`, `dari_penjahit`, `ke_penjahit`, `tgl_oper`, `alasan`) VALUES
(1, 4, 1, 3, '2026-11-19', 'Orderan Ratna sedang banyak');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pelanggan`
--

CREATE TABLE `pelanggan` (
  `id_pelanggan` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `telepon` varchar(20) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `dibuat_oleh` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pelanggan`
--

INSERT INTO `pelanggan` (`id_pelanggan`, `nama`, `telepon`, `alamat`, `password`, `dibuat_oleh`) VALUES
(1, 'Siti Aminah', '081234567890', 'Jl. Melati No. 5, Pekanbaru', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', NULL),
(2, 'Rina Marlina', '082112345678', 'Jl. Sudirman No. 21, Pekanbaru', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', NULL),
(3, 'Dewi Kartika', '085233344455', 'Jl. Garuda Sakti KM 2, Pekanbaru', NULL, 2),
(4, 'Budi Santoso', '081377788899', 'Jl. Arifin Ahmad No. 10, Pekanbaru', NULL, 3),
(5, 'budi', '082286895192', '', '$2y$10$RFHIWf/B.s1UVMFEvNDbuOqR2hOpNJc/AI8Urf0qs/YfqX/Y3IAiK', NULL),
(6, 'adwa', '085263869667', 'JL. PURWODADI', '$2y$10$x75vlLvTdZ/ZJxRe9Y0Q.OSJov8USjRH6L0j/QBXmw.ZfcdoG9AUS', NULL),
(7, 'tya', '082284174966', 'jl. bulcin', '$2y$10$PsDpyuuWuynaZqVvd8oWPO/5UpbLDhQ/ac9IDUaFmr.J/pW17HPlS', NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `pembayaran`
--

CREATE TABLE `pembayaran` (
  `id_bayar` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `tgl_bayar` date NOT NULL,
  `jumlah` int(11) NOT NULL,
  `jenis` enum('DP','Cicilan','Pelunasan') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pembayaran`
--

INSERT INTO `pembayaran` (`id_bayar`, `id_pesanan`, `tgl_bayar`, `jumlah`, `jenis`) VALUES
(1, 1, '2026-12-19', 150000, 'DP'),
(2, 2, '2026-12-14', 80000, 'Pelunasan'),
(3, 3, '2026-11-19', 100000, 'DP'),
(4, 3, '2026-11-19', 175000, 'Pelunasan'),
(5, 4, '2026-11-19', 300000, 'Pelunasan'),
(6, 5, '2026-10-19', 250000, 'Pelunasan'),
(7, 7, '2026-12-22', 30000, 'Pelunasan'),
(8, 8, '2026-12-22', 40000, 'Pelunasan'),
(9, 10, '2026-12-22', 150000, 'Pelunasan'),
(10, 9, '2026-12-22', 150000, 'Pelunasan'),
(11, 6, '2026-12-22', 350000, 'Pelunasan');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengingat_wa`
--

CREATE TABLE `pengingat_wa` (
  `id_pengingat` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `jenis` varchar(20) NOT NULL,
  `dikirim_oleh` varchar(100) NOT NULL,
  `tgl_kirim` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pengingat_wa`
--

INSERT INTO `pengingat_wa` (`id_pengingat`, `id_pesanan`, `jenis`, `dikirim_oleh`, `tgl_kirim`) VALUES
(1, 8, 'siap', 'Ratna', '2026-12-22 09:43:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `penjahit`
--

CREATE TABLE `penjahit` (
  `id_penjahit` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `telepon` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `penjahit`
--

INSERT INTO `penjahit` (`id_penjahit`, `nama`, `telepon`) VALUES
(1, 'Ratna', '081311110001'),
(2, 'Dina', '081311110002'),
(3, 'Suripa Aini', '081311110003');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pesanan`
--

CREATE TABLE `pesanan` (
  `id_pesanan` int(11) NOT NULL,
  `id_pelanggan` int(11) NOT NULL,
  `id_layanan` int(11) NOT NULL,
  `id_penjahit` int(11) DEFAULT NULL,
  `id_model` int(11) DEFAULT NULL,
  `gambar_referensi` varchar(120) DEFAULT NULL,
  `jumlah` int(11) NOT NULL DEFAULT 1,
  `harga_satuan` int(11) NOT NULL,
  `total` int(11) NOT NULL,
  `tgl_pesan` date NOT NULL,
  `tgl_selesai` date DEFAULT NULL,
  `status` enum('Menunggu','Proses','Selesai','Diambil') NOT NULL DEFAULT 'Proses',
  `catatan` varchar(255) DEFAULT NULL,
  `notif_baca` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pesanan`
--

INSERT INTO `pesanan` (`id_pesanan`, `id_pelanggan`, `id_layanan`, `id_penjahit`, `id_model`, `gambar_referensi`, `jumlah`, `harga_satuan`, `total`, `tgl_pesan`, `tgl_selesai`, `status`, `catatan`, `notif_baca`) VALUES
(1, 1, 1, 1, 1, NULL, 1, 350000, 400000, '2026-12-19', NULL, 'Proses', 'Warna navy, lengan panjang', 1),
(2, 2, 5, 2, NULL, NULL, 2, 40000, 80000, '2026-12-14', '2026-12-15', 'Selesai', 'Kecilkan 3 cm', 1),
(3, 3, 2, 2, 6, NULL, 1, 250000, 275000, '2026-11-19', '2026-11-24', 'Diambil', 'Ukuran L', 1),
(4, 4, 3, 3, 7, NULL, 2, 150000, 300000, '2026-11-19', '2026-11-24', 'Diambil', 'Ukuran M dan L', 1),
(5, 1, 2, 2, 4, NULL, 1, 250000, 250000, '2026-10-19', '2026-10-24', 'Diambil', 'Warna maroon', 1),
(6, 2, 1, 1, 3, NULL, 1, 350000, 350000, '2026-12-19', '2026-12-22', 'Selesai', 'Request Ratna, untuk wisuda', 0),
(7, 6, 4, 1, NULL, NULL, 1, 30000, 30000, '2026-12-21', '2026-12-22', 'Selesai', '', 1),
(8, 7, 5, 1, NULL, NULL, 1, 40000, 40000, '2026-12-22', '2026-12-22', 'Diambil', '', 1),
(9, 7, 3, 3, 7, 'ref_20261222094952_182713.png', 1, 150000, 150000, '2026-12-22', '2026-12-22', 'Selesai', '', 1),
(10, 7, 3, 3, 8, NULL, 1, 150000, 150000, '2026-12-22', '2026-12-22', 'Selesai', '', 1),
(11, 6, 3, 3, 9, NULL, 1, 150000, 150000, '2026-12-22', NULL, 'Menunggu', '', 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_status`
--

CREATE TABLE `riwayat_status` (
  `id_riwayat` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `status_lama` varchar(20) DEFAULT NULL,
  `status_baru` varchar(20) NOT NULL,
  `diubah_oleh` varchar(100) NOT NULL,
  `waktu` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `riwayat_status`
--

INSERT INTO `riwayat_status` (`id_riwayat`, `id_pesanan`, `status_lama`, `status_baru`, `diubah_oleh`, `waktu`) VALUES
(1, 1, NULL, 'Proses', 'Ratna', '2026-12-19 09:00:00'),
(2, 2, NULL, 'Proses', 'Dina', '2026-12-14 09:00:00'),
(3, 3, NULL, 'Proses', 'Dina', '2026-11-19 09:00:00'),
(4, 4, NULL, 'Proses', 'Suripa Aini', '2026-11-19 09:00:00'),
(5, 5, NULL, 'Proses', 'Dina', '2026-10-19 09:00:00'),
(6, 6, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-19 09:00:00'),
(8, 2, 'Proses', 'Selesai', 'Dina', '2026-12-15 15:00:00'),
(9, 3, 'Proses', 'Selesai', 'Dina', '2026-11-24 15:00:00'),
(10, 4, 'Proses', 'Selesai', 'Suripa Aini', '2026-11-24 15:00:00'),
(11, 5, 'Proses', 'Selesai', 'Dina', '2026-10-24 15:00:00'),
(15, 3, 'Selesai', 'Diambil', 'Dina', '2026-11-25 10:00:00'),
(16, 4, 'Selesai', 'Diambil', 'Suripa Aini', '2026-11-25 10:00:00'),
(17, 5, 'Selesai', 'Diambil', 'Dina', '2026-10-25 10:00:00'),
(18, 7, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-21 02:54:22'),
(19, 8, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-22 09:40:23'),
(20, 8, 'Menunggu', 'Selesai', 'Ratna', '2026-12-22 09:41:09'),
(21, 7, 'Menunggu', 'Selesai', 'Ratna', '2026-12-22 09:42:32'),
(22, 6, 'Menunggu', 'Selesai', 'Ratna', '2026-12-22 09:42:35'),
(23, 8, 'Selesai', 'Diambil', 'Ratna', '2026-12-22 09:44:15'),
(24, 9, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-22 09:49:52'),
(25, 10, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-22 10:38:20'),
(26, 10, 'Menunggu', 'Selesai', 'Suripa Aini', '2026-12-22 10:43:53'),
(27, 9, 'Menunggu', 'Selesai', 'Suripa Aini', '2026-12-22 10:43:56'),
(28, 11, NULL, 'Menunggu', 'Pelanggan (online)', '2026-12-22 14:29:08');

-- --------------------------------------------------------

--
-- Struktur dari tabel `ukuran_pesanan`
--

CREATE TABLE `ukuran_pesanan` (
  `id_pesanan` int(11) NOT NULL,
  `lingkar_dada` decimal(5,1) DEFAULT NULL,
  `lingkar_pinggang` decimal(5,1) DEFAULT NULL,
  `lingkar_pinggul` decimal(5,1) DEFAULT NULL,
  `lebar_bahu` decimal(5,1) DEFAULT NULL,
  `panjang_baju` decimal(5,1) DEFAULT NULL,
  `panjang_lengan` decimal(5,1) DEFAULT NULL,
  `lingkar_lengan` decimal(5,1) DEFAULT NULL,
  `panjang_rok` decimal(5,1) DEFAULT NULL,
  `ukuran_lain` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `ukuran_pesanan`
--

INSERT INTO `ukuran_pesanan` (`id_pesanan`, `lingkar_dada`, `lingkar_pinggang`, `lingkar_pinggul`, `lebar_bahu`, `panjang_baju`, `panjang_lengan`, `lingkar_lengan`, `panjang_rok`, `ukuran_lain`) VALUES
(1, 92.0, 74.0, 98.0, 38.0, 60.0, 58.0, 28.0, 105.0, 'Lingkar leher 36'),
(3, 96.0, 80.0, 102.0, 39.0, 135.0, 57.0, 29.0, NULL, NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `ulasan`
--

CREATE TABLE `ulasan` (
  `id_ulasan` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `bintang` tinyint(4) NOT NULL,
  `komentar` varchar(255) DEFAULT NULL,
  `tgl_ulasan` date NOT NULL,
  `foto` varchar(120) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `ulasan`
--

INSERT INTO `ulasan` (`id_ulasan`, `id_pesanan`, `bintang`, `komentar`, `tgl_ulasan`, `foto`) VALUES
(1, 3, 5, 'Jahitannya rapi dan pas di badan, terima kasih Dina!', '2026-11-19', NULL),
(2, 4, 4, 'Seragam sesuai ukuran, selesai tepat waktu.', '2026-11-19', NULL),
(3, 5, 5, 'Dina jahitannya halus, pasti pesan lagi.', '2026-10-19', NULL),
(4, 8, 5, 'mantap buk', '2026-12-22', NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id_user` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `peran` enum('admin','penjahit') NOT NULL DEFAULT 'penjahit',
  `id_penjahit` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id_user`, `username`, `password`, `nama_lengkap`, `peran`, `id_penjahit`) VALUES
(1, 'admin', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', 'Admin Pemilik', 'admin', NULL),
(2, 'ratna', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', 'Ratna', 'penjahit', 1),
(3, 'dina', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', 'Dina', 'penjahit', 2),
(4, 'suripa', '$2y$10$AlRRsYvy9P2e4N/0LkaLD.F7eecTESr3sp3D5zMmtQLRIlr49xQ1i', 'Suripa Aini', 'penjahit', 3);

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `biaya_tambahan`
--
ALTER TABLE `biaya_tambahan`
  ADD PRIMARY KEY (`id_biaya`),
  ADD KEY `id_pesanan` (`id_pesanan`);

--
-- Indeks untuk tabel `layanan`
--
ALTER TABLE `layanan`
  ADD PRIMARY KEY (`id_layanan`),
  ADD KEY `id_penjahit` (`id_penjahit`);

--
-- Indeks untuk tabel `model_referensi`
--
ALTER TABLE `model_referensi`
  ADD PRIMARY KEY (`id_model`),
  ADD KEY `id_layanan` (`id_layanan`);

--
-- Indeks untuk tabel `oper_pesanan`
--
ALTER TABLE `oper_pesanan`
  ADD PRIMARY KEY (`id_oper`),
  ADD KEY `id_pesanan` (`id_pesanan`),
  ADD KEY `dari_penjahit` (`dari_penjahit`),
  ADD KEY `ke_penjahit` (`ke_penjahit`);

--
-- Indeks untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  ADD PRIMARY KEY (`id_pelanggan`),
  ADD KEY `dibuat_oleh` (`dibuat_oleh`);

--
-- Indeks untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`id_bayar`),
  ADD KEY `id_pesanan` (`id_pesanan`);

--
-- Indeks untuk tabel `pengingat_wa`
--
ALTER TABLE `pengingat_wa`
  ADD PRIMARY KEY (`id_pengingat`),
  ADD KEY `id_pesanan` (`id_pesanan`);

--
-- Indeks untuk tabel `penjahit`
--
ALTER TABLE `penjahit`
  ADD PRIMARY KEY (`id_penjahit`);

--
-- Indeks untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id_pesanan`),
  ADD KEY `id_pelanggan` (`id_pelanggan`),
  ADD KEY `id_layanan` (`id_layanan`),
  ADD KEY `id_penjahit` (`id_penjahit`),
  ADD KEY `id_model` (`id_model`);

--
-- Indeks untuk tabel `riwayat_status`
--
ALTER TABLE `riwayat_status`
  ADD PRIMARY KEY (`id_riwayat`),
  ADD KEY `id_pesanan` (`id_pesanan`);

--
-- Indeks untuk tabel `ukuran_pesanan`
--
ALTER TABLE `ukuran_pesanan`
  ADD PRIMARY KEY (`id_pesanan`);

--
-- Indeks untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  ADD PRIMARY KEY (`id_ulasan`),
  ADD UNIQUE KEY `id_pesanan` (`id_pesanan`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `id_penjahit` (`id_penjahit`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `biaya_tambahan`
--
ALTER TABLE `biaya_tambahan`
  MODIFY `id_biaya` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `layanan`
--
ALTER TABLE `layanan`
  MODIFY `id_layanan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT untuk tabel `model_referensi`
--
ALTER TABLE `model_referensi`
  MODIFY `id_model` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `oper_pesanan`
--
ALTER TABLE `oper_pesanan`
  MODIFY `id_oper` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  MODIFY `id_pelanggan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `id_bayar` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `pengingat_wa`
--
ALTER TABLE `pengingat_wa`
  MODIFY `id_pengingat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `penjahit`
--
ALTER TABLE `penjahit`
  MODIFY `id_penjahit` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id_pesanan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `riwayat_status`
--
ALTER TABLE `riwayat_status`
  MODIFY `id_riwayat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  MODIFY `id_ulasan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `biaya_tambahan`
--
ALTER TABLE `biaya_tambahan`
  ADD CONSTRAINT `biaya_tambahan_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `layanan`
--
ALTER TABLE `layanan`
  ADD CONSTRAINT `layanan_ibfk_1` FOREIGN KEY (`id_penjahit`) REFERENCES `penjahit` (`id_penjahit`);

--
-- Ketidakleluasaan untuk tabel `model_referensi`
--
ALTER TABLE `model_referensi`
  ADD CONSTRAINT `model_referensi_ibfk_1` FOREIGN KEY (`id_layanan`) REFERENCES `layanan` (`id_layanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `oper_pesanan`
--
ALTER TABLE `oper_pesanan`
  ADD CONSTRAINT `oper_pesanan_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  ADD CONSTRAINT `oper_pesanan_ibfk_2` FOREIGN KEY (`dari_penjahit`) REFERENCES `penjahit` (`id_penjahit`),
  ADD CONSTRAINT `oper_pesanan_ibfk_3` FOREIGN KEY (`ke_penjahit`) REFERENCES `penjahit` (`id_penjahit`);

--
-- Ketidakleluasaan untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  ADD CONSTRAINT `pelanggan_ibfk_1` FOREIGN KEY (`dibuat_oleh`) REFERENCES `penjahit` (`id_penjahit`) ON DELETE SET NULL;

--
-- Ketidakleluasaan untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `pembayaran_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pengingat_wa`
--
ALTER TABLE `pengingat_wa`
  ADD CONSTRAINT `pengingat_wa_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `pesanan_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`),
  ADD CONSTRAINT `pesanan_ibfk_2` FOREIGN KEY (`id_layanan`) REFERENCES `layanan` (`id_layanan`),
  ADD CONSTRAINT `pesanan_ibfk_3` FOREIGN KEY (`id_penjahit`) REFERENCES `penjahit` (`id_penjahit`),
  ADD CONSTRAINT `pesanan_ibfk_4` FOREIGN KEY (`id_model`) REFERENCES `model_referensi` (`id_model`) ON DELETE SET NULL;

--
-- Ketidakleluasaan untuk tabel `riwayat_status`
--
ALTER TABLE `riwayat_status`
  ADD CONSTRAINT `riwayat_status_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `ukuran_pesanan`
--
ALTER TABLE `ukuran_pesanan`
  ADD CONSTRAINT `ukuran_pesanan_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  ADD CONSTRAINT `ulasan_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`id_penjahit`) REFERENCES `penjahit` (`id_penjahit`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
