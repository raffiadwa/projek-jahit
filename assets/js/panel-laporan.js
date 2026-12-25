/* panel-laporan.js : laporan (grafik per hari/minggu/bulan/tahun, laporan harian, rekap per penjahit, per layanan, setahun) */
(function (w) {
    "use strict";
    const J = w.Jahit, e = J.esc, UI = w.PanelUI, PV = w.PV;
    const $ = (s, a) => (a || document).querySelector(s);
    const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const WARNA = ["#6e2f3c", "#2e7d8a", "#d9a23c", "#7a8f3a", "#8a5aa8", "#4f6fb3", "#c0623f"];
    const state = { mode: "hari" };
    const rp = (n) => J.rupiah(n);
    const tglPanjang = (t) => { const d = new Date(t + "T00:00:00"); return HARI[d.getDay()] + ", " + d.getDate() + " " + UI.namaBulan[d.getMonth()] + " " + d.getFullYear(); };
    const hariDalamBulan = (th, bl) => new Date(th, bl, 0).getDate();
    const stat = (l, n, k) => '<div class="col-6 col-lg-4"><div class="lap-kartu lap-stat h-100"><div class="lbl">' + l + '</div><div class="nilai">' + n + '</div><div class="ket">' + k + "</div></div></div>";
    const tabel = (kepala, baris, kosong, kanan) => '<div class="lap-t mb-3"><table class="table mb-0"><thead><tr>' + kepala.map((k, i) => "<th" + (kanan && kanan.indexOf(i) >= 0 ? ' class="kanan"' : "") + ">" + k + "</th>").join("") + "</tr></thead><tbody>"
        + (baris.length ? baris.join("") : '<tr><td colspan="' + kepala.length + '" class="text-center text-muted">' + kosong + "</td></tr>") + "</tbody></table></div>";

    PV["/laporan"] = function (isi, _p, q) {
        const s = UI.sesi(), admin = s.peran === "admin";
        const st = { bln: /^\d{4}-\d{2}$/.test(q.bulan || "") ? q.bulan : J.hariIni().slice(0, 7), pj: admin ? Number(q.penjahit || 0) : s.id_penjahit, hari: /^\d{4}-\d{2}-\d{2}$/.test(q.tanggal || "") ? q.tanggal : "" };
        if (admin && st.pj && !J.cari("penjahit", "id_penjahit", st.pj)) { st.pj = 0; }
        const bagianPj = () => { const pj = st.pj && J.cari("penjahit", "id_penjahit", st.pj); return pj ? "Penjahit " + pj.nama : "Semua penjahit"; };
        isi.innerHTML = '<div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3"><div><h3 class="mb-1">Laporan</h3><div class="text-muted" id="subLap"></div></div><button class="btn btn-outline-secondary d-print-none" id="cetak" type="button"><i class="bi bi-printer" aria-hidden="true"></i> Cetak</button></div>'
            + '<div class="lap-kartu mb-4 d-print-none"><div class="row g-2 align-items-end"><div class="col-sm-4 col-md-3"><label class="form-label" for="lb">Bulan</label><input id="lb" type="month" class="form-control" value="' + st.bln + '"></div>'
            + (admin ? '<div class="col-sm-5 col-md-4"><label class="form-label" for="lp">Penjahit</label><select id="lp" class="form-select"><option value="0">Semua penjahit</option>' + J.tabel("penjahit").map((p) => '<option value="' + p.id_penjahit + '"' + (p.id_penjahit === st.pj ? " selected" : "") + ">" + e(p.nama) + "</option>").join("") + "</select></div>" : "") + '</div></div><div id="isiLaporan"></div>';
        const gambar = () => {
            const th = Number(st.bln.slice(0, 4)), bl = Number(st.bln.slice(5)), hb = hariDalamBulan(th, bl), semuaP = J.semuaPesanan(), scope = semuaP.filter((p) => !st.pj || p.id_penjahit === st.pj), ids = scope.map((p) => p.id_pesanan);
            const adaPesanan = (id) => ids.indexOf(id) >= 0, bayarAll = J.tabel("pembayaran").filter((b) => adaPesanan(b.id_pesanan));
            const pesananBln = scope.filter((p) => p.tgl_pesan.slice(0, 7) === st.bln).sort((a, b) => a.tgl_pesan.localeCompare(b.tgl_pesan) || a.id_pesanan - b.id_pesanan);
            const bayarBln = bayarAll.filter((b) => b.tgl_bayar.slice(0, 7) === st.bln), masukBln = bayarBln.reduce((a, b) => a + b.jumlah, 0);
            const selesaiBln = pesananBln.filter((p) => p.status === "Selesai" || p.status === "Diambil").length, tagihanBln = pesananBln.reduce((a, p) => a + p.total, 0);
            const biayaBln = pesananBln.reduce((a, p) => a + J.biayaTotal(p.id_pesanan), 0), sudahBayarBln = pesananBln.reduce((a, p) => a + p.dibayar, 0);
            const ulBln = J.tabel("ulasan").filter((u) => adaPesanan(u.id_pesanan) && u.tgl_ulasan.slice(0, 7) === st.bln), rata = ulBln.length ? ulBln.reduce((a, u) => a + u.bintang, 0) / ulBln.length : null;
            $("#subLap").textContent = bagianPj() + " | " + UI.namaBulan[bl - 1] + " " + th;

            /* ----- seri grafik: satu warna per penjahit ----- */
            const daftarPj = st.pj ? [J.cari("penjahit", "id_penjahit", st.pj)] : J.tabel("penjahit").slice();
            const seriDasar = daftarPj.map((p, i) => ({ id: p.id_penjahit, nama: p.nama, warna: WARNA[i % WARNA.length], nilai: [] }));
            const pjDari = (idPes) => { const p = J.cari("pesanan", "id_pesanan", idPes); return p ? p.id_penjahit : null; };
            const adaLain = bayarAll.some((b) => !seriDasar.some((sr) => sr.id === pjDari(b.id_pesanan)));
            if (adaLain) { seriDasar.push({ id: null, nama: "Lainnya", warna: "#9a8f91", nilai: [] }); }
            const hitungSeri = (jumlahBatang, cocok) => { seriDasar.forEach((sr) => { sr.nilai = []; for (let i = 0; i < jumlahBatang; i++) { sr.nilai.push(0); } }); bayarAll.forEach((b) => { const idx = cocok(b.tgl_bayar); if (idx < 0 || idx >= jumlahBatang) { return; } const pjb = pjDari(b.id_pesanan), sr = seriDasar.find((x) => x.id === pjb) || seriDasar.find((x) => x.id === null); if (sr) { sr.nilai[idx] += b.jumlah; } }); };
            let label = [], sumbuX = "", sub = "", periodeTotal = 0;
            if (state.mode === "hari") { for (let d = 1; d <= hb; d++) { label.push(String(d)); } hitungSeri(hb, (t) => (t.slice(0, 7) === st.bln ? Number(t.slice(8)) - 1 : -1)); sumbuX = "Tanggal, " + UI.namaBulan[bl - 1] + " " + th; sub = "Uang masuk per hari"; periodeTotal = masukBln; }
            else if (state.mode === "minggu") {
                const seg = []; let awal = 1; for (let d = 1; d <= hb; d++) { const dow = new Date(th, bl - 1, d).getDay(); if (dow === 0 || d === hb) { seg.push([awal, d]); awal = d + 1; } }
                label = seg.map((x, i) => "M" + (i + 1) + " (" + x[0] + (x[1] > x[0] ? "-" + x[1] : "") + ")"); hitungSeri(seg.length, (t) => { if (t.slice(0, 7) !== st.bln) { return -1; } const d = Number(t.slice(8)); return seg.findIndex((x) => d >= x[0] && d <= x[1]); }); sumbuX = "Minggu (Senin sampai Minggu), " + UI.namaBulan[bl - 1] + " " + th; sub = "Uang masuk per minggu"; periodeTotal = masukBln;
            } else if (state.mode === "bulan") { label = UI.namaBulan.map((n) => n.slice(0, 3)); hitungSeri(12, (t) => (t.slice(0, 4) === String(th) ? Number(t.slice(5, 7)) - 1 : -1)); sumbuX = "Bulan, tahun " + th; sub = "Uang masuk per bulan, " + th; periodeTotal = seriDasar.reduce((a, sr) => a + sr.nilai.reduce((x, y) => x + y, 0), 0); }
            else { for (let y = th - 4; y <= th; y++) { label.push(String(y)); } hitungSeri(5, (t) => { const i = Number(t.slice(0, 4)) - (th - 4); return i; }); sumbuX = "Tahun"; sub = "Uang masuk per tahun (5 tahun terakhir)"; periodeTotal = seriDasar.reduce((a, sr) => a + sr.nilai.reduce((x, y) => x + y, 0), 0); }

            /* ----- laporan harian ----- */
            let hari = st.hari && st.hari.slice(0, 7) === st.bln ? st.hari : (st.bln === J.hariIni().slice(0, 7) ? J.hariIni() : st.bln + "-01");
            const bayarHari = bayarAll.filter((b) => b.tgl_bayar === hari), masukHari = scope.filter((p) => p.tgl_pesan === hari);
            const statusHari = J.tabel("riwayat_status").filter((r) => adaPesanan(r.id_pesanan) && (r.status_baru === "Selesai" || r.status_baru === "Diambil") && r.waktu.slice(0, 10) === hari);
            const nmPel = (idPes) => (J.lengkap(J.cari("pesanan", "id_pesanan", idPes)) || {}).pelanggan;
            const lay = (idPes) => (J.lengkap(J.cari("pesanan", "id_pesanan", idPes)) || {}).layanan;
            const totalHari = bayarHari.reduce((a, b) => a + b.jumlah, 0), kemarin = J.tambahHari(hari, -1), besok = J.tambahHari(hari, 1);
            const navHari = (t) => "#/laporan?bulan=" + t.slice(0, 7) + (st.pj ? "&penjahit=" + st.pj : "") + "&tanggal=" + t;

            /* ----- rekap per layanan, per penjahit, setahun ----- */
            const grupLayanan = {}; pesananBln.forEach((p) => { const k = p.id_layanan; grupLayanan[k] = grupLayanan[k] || { nama: p.layanan, pj: p.penjahit, n: 0, jml: 0, total: 0 }; grupLayanan[k].n += 1; grupLayanan[k].jml += p.jumlah; grupLayanan[k].total += p.total; });
            const barisLayanan = Object.keys(grupLayanan).map((k) => grupLayanan[k]).sort((a, b) => b.total - a.total);
            const setahun = []; for (let m = 1; m <= 12; m++) { const pfx = th + "-" + J.pad(m), ps = scope.filter((p) => p.tgl_pesan.slice(0, 7) === pfx); setahun.push({ m: m, jml: ps.length, tagihan: ps.reduce((a, p) => a + p.total, 0), masuk: bayarAll.filter((b) => b.tgl_bayar.slice(0, 7) === pfx).reduce((a, b) => a + b.jumlah, 0) }); }

            $("#isiLaporan").innerHTML = '<div class="row g-3 mb-4">' + stat("Pesanan Masuk", pesananBln.length, UI.namaBulan[bl - 1] + " " + th) + stat("Pesanan Selesai", selesaiBln, "selesai atau sudah diambil") + stat("Total Tagihan", rp(tagihanBln), "termasuk biaya tambahan " + rp(biayaBln))
                + stat("Uang Masuk", rp(masukBln), bayarBln.length + " pembayaran bulan ini") + stat("Belum Dibayar", rp(Math.max(tagihanBln - sudahBayarBln, 0)), "dari pesanan bulan ini") + stat("Rating Pelayanan", rata === null ? "-" : rata.toFixed(1).replace(".", ",") + " / 5", ulBln.length + " ulasan bulan ini") + "</div>"
                + '<div class="lap-kartu mb-4"><div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1"><h5 class="mb-0">Penghasilan</h5><div class="lap-mode d-print-none" role="group" aria-label="Rentang grafik">' + [["hari", "Per Hari"], ["minggu", "Per Minggu"], ["bulan", "Per Bulan"], ["tahun", "Per Tahun"]].map((m) => '<button type="button" data-mode="' + m[0] + '" class="' + (state.mode === m[0] ? "aktif" : "") + '" aria-pressed="' + (state.mode === m[0]) + '">' + m[1] + "</button>").join("") + "</div></div>"
                + '<div class="lap-sub mb-2">' + sub + ". Total: <strong>" + rp(periodeTotal) + "</strong></div>" + '<div class="mb-2">' + seriDasar.map((sr) => '<span class="lap-legend"><i style="background:' + sr.warna + '"></i>' + e(sr.nama) + "</span>").join("") + "</div>" + J.grafikTumpuk(label, seriDasar, sumbuX) + "</div>"
                + '<h5 class="lap-judul">Laporan Harian</h5><div class="lap-kartu mb-4"><div class="d-flex flex-wrap align-items-center gap-2 mb-3 d-print-none lap-nav"><a class="btn btn-outline-secondary btn-sm" href="' + navHari(kemarin) + '" aria-label="Hari sebelumnya"><i class="bi bi-chevron-left" aria-hidden="true"></i></a>'
                + '<label class="visually-hidden" for="lt">Tanggal</label><input id="lt" type="date" class="form-control form-control-sm w-auto" value="' + hari + '"><a class="btn btn-outline-secondary btn-sm" href="' + navHari(besok) + '" aria-label="Hari berikutnya"><i class="bi bi-chevron-right" aria-hidden="true"></i></a><a class="btn btn-outline-primary btn-sm" href="' + navHari(J.hariIni()) + '">Hari ini</a></div>'
                + '<div class="fw-semibold mb-3">' + tglPanjang(hari) + '</div><div class="row g-3 mb-3"><div class="col-md-4"><div class="lap-mini"><div class="lap-sub">Uang diterima</div><div class="nilai">' + rp(totalHari) + '</div></div></div><div class="col-md-4"><div class="lap-mini"><div class="lap-sub">Pesanan masuk</div><div class="nilai">' + masukHari.length + '</div></div></div><div class="col-md-4"><div class="lap-mini"><div class="lap-sub">Jahitan selesai atau diambil</div><div class="nilai">' + statusHari.length + "</div></div></div></div>"
                + '<div class="lap-sub-judul">Pembayaran diterima</div>' + tabel(["Pesanan", "Pelanggan", "Jenis", "Jumlah"], bayarHari.map((b) => "<tr><td>#" + b.id_pesanan + "</td><td>" + e(nmPel(b.id_pesanan)) + "</td><td>" + e(b.jenis) + '</td><td class="kanan">' + rp(b.jumlah) + "</td></tr>"), "Tidak ada pembayaran pada hari ini.", [3])
                + '<div class="lap-sub-judul">Pesanan masuk</div>' + tabel(["Pesanan", "Pelanggan", "Layanan", "Total"], masukHari.map((p) => "<tr><td>#" + p.id_pesanan + "</td><td>" + e(p.pelanggan) + "</td><td>" + e(p.layanan) + " x" + p.jumlah + '</td><td class="kanan">' + rp(p.total) + "</td></tr>"), "Tidak ada pesanan masuk pada hari ini.", [3])
                + '<div class="lap-sub-judul">Jahitan selesai dan diambil</div>' + tabel(["Pesanan", "Pelanggan", "Layanan", "Status"], statusHari.map((r) => "<tr><td>#" + r.id_pesanan + "</td><td>" + e(nmPel(r.id_pesanan)) + "</td><td>" + e(lay(r.id_pesanan)) + "</td><td>" + e(r.status_baru) + "</td></tr>"), "Tidak ada jahitan selesai atau diambil pada hari ini.") + "</div>"
                + (admin && !st.pj ? '<h5 class="lap-judul">Rekap per Penjahit, ' + UI.namaBulan[bl - 1] + " " + th + "</h5>" + tabel(["Penjahit", "Pesanan masuk", "Selesai", "Total tagihan", "Uang masuk"], J.tabel("penjahit").map((p) => { const ps = pesananBln.filter((x) => x.id_penjahit === p.id_penjahit); return "<tr><td>" + e(p.nama) + '</td><td class="kanan">' + ps.length + '</td><td class="kanan">' + ps.filter((x) => x.status === "Selesai" || x.status === "Diambil").length + '</td><td class="kanan">' + rp(ps.reduce((a, x) => a + x.total, 0)) + '</td><td class="kanan">' + rp(UI.uangMasuk(p.id_penjahit, st.bln)) + "</td></tr>"; }), "Belum ada penjahit.", [1, 2, 3, 4]) : "")
                + '<h5 class="lap-judul">Rincian Pesanan, ' + UI.namaBulan[bl - 1] + " " + th + "</h5>" + tabel(["No.", "Tanggal", "Pelanggan", "Layanan"].concat(admin && !st.pj ? ["Penjahit"] : []).concat(["Total", "Dibayar", "Status"]), pesananBln.map((p) => "<tr><td>#" + p.id_pesanan + "</td><td>" + J.tglIndo(p.tgl_pesan) + "</td><td>" + e(p.pelanggan) + "</td><td>" + e(p.layanan) + " x" + p.jumlah + "</td>" + (admin && !st.pj ? "<td>" + e(p.penjahit || "-") + "</td>" : "") + '<td class="kanan">' + rp(p.total) + '</td><td class="kanan">' + rp(p.dibayar) + "</td><td>" + e(p.status) + "</td></tr>"), "Tidak ada pesanan pada bulan ini.", admin && !st.pj ? [5, 6] : [4, 5])
                + '<h5 class="lap-judul">Rekap per Layanan, ' + UI.namaBulan[bl - 1] + " " + th + "</h5>" + tabel(["Layanan"].concat(admin && !st.pj ? ["Penjahit"] : []).concat(["Pesanan", "Jumlah", "Total tagihan"]), barisLayanan.map((x) => "<tr><td>" + e(x.nama) + "</td>" + (admin && !st.pj ? "<td>" + e(x.pj || "-") + "</td>" : "") + '<td class="kanan">' + x.n + '</td><td class="kanan">' + x.jml + '</td><td class="kanan">' + rp(x.total) + "</td></tr>"), "Tidak ada pesanan pada bulan ini.", admin && !st.pj ? [2, 3, 4] : [1, 2, 3])
                + '<h5 class="lap-judul">Rekap Setahun, ' + th + "</h5>" + '<div class="lap-t mb-3"><table class="table mb-0"><thead><tr><th>Bulan</th><th class="kanan">Pesanan</th><th class="kanan">Total tagihan</th><th class="kanan">Uang masuk</th></tr></thead><tbody>'
                + setahun.map((r) => '<tr class="' + (r.m === bl ? "baris-ini" : "") + '"><td>' + UI.namaBulan[r.m - 1] + '</td><td class="kanan">' + r.jml + '</td><td class="kanan">' + rp(r.tagihan) + '</td><td class="kanan">' + rp(r.masuk) + "</td></tr>").join("")
                + '</tbody><tfoot><tr><td>Total ' + th + '</td><td class="kanan">' + setahun.reduce((a, r) => a + r.jml, 0) + '</td><td class="kanan">' + rp(setahun.reduce((a, r) => a + r.tagihan, 0)) + '</td><td class="kanan">' + rp(setahun.reduce((a, r) => a + r.masuk, 0)) + "</td></tr></tfoot></table></div>";
            J.tumpukTabel($("#isiLaporan"));
            $("#isiLaporan").querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.mode; gambar(); }));
            $("#lt").addEventListener("change", (ev) => { if (ev.target.value) { J.tuju(navHari(ev.target.value)); } });
        };
        $("#lb").addEventListener("change", (ev) => { if (ev.target.value) { J.tuju("#/laporan?bulan=" + ev.target.value + (st.pj && admin ? "&penjahit=" + st.pj : "")); } });
        const lp = $("#lp"); if (lp) { lp.addEventListener("change", (ev) => J.tuju("#/laporan?bulan=" + st.bln + (Number(ev.target.value) ? "&penjahit=" + ev.target.value : ""))); }
        $("#cetak").addEventListener("click", () => w.print());
        gambar();
    };
})(window);
