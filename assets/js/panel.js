/* panel.js : kerangka panel (login, sidebar, modal, notifikasi) + dashboard, ulasan, akun */
(function (w) {
    "use strict";
    const J = w.Jahit, e = J.esc;
    const $ = (s, a) => (a || document).querySelector(s);
    const PV = (w.PV = {});            // daftar halaman: PV["/pesanan"] = function (isi, params, q)
    const UI = (w.PanelUI = {});
    const sesi = () => J.staf();
    UI.sesi = sesi;
    const bulanIni = () => J.hariIni().slice(0, 7);
    const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    UI.namaBulan = namaBulan;
    UI.galat = (el, t) => { el.innerHTML = t ? '<div class="alert alert-danger" role="alert">' + e(t) + "</div>" : ""; };
    UI.judul = (t, sub, aksi) => '<div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4"><div><h3 class="mb-1">' + e(t) + "</h3>" + (sub ? '<div class="text-muted">' + sub + "</div>" : "") + "</div>" + (aksi ? '<div class="d-flex flex-wrap gap-2">' + aksi + "</div>" : "") + "</div>";
    UI.badgeStatus = (s) => '<span class="badge bg-' + J.warnaStatus(s) + '">' + e(s) + "</span>";
    UI.badgeBayar = (s) => '<span class="badge bg-' + J.warnaBayar(s) + '">' + e(s) + "</span>";
    UI.pesananSaya = () => { const s = sesi(); return J.semuaPesanan().filter((p) => s && p.id_penjahit === s.id_penjahit); };

    /* ---------- modal ---------- */
    let modalObj = null, modalHandler = null;
    UI.modal = function (judul, isi, onSubmit, label, kelasSimpan) {
        const el = document.getElementById("modalApp"), form = $("#modalForm");
        $("#modalJudul").textContent = judul; $("#modalIsi").innerHTML = isi; $("#modalGalat").textContent = "";
        const sb = $("#modalSimpan"); sb.textContent = label || "Simpan"; sb.className = "btn " + (kelasSimpan || "btn-primary"); sb.disabled = false; sb.style.display = onSubmit ? "" : "none";
        modalObj = modalObj || w.bootstrap.Modal.getOrCreateInstance(el);
        modalHandler = onSubmit;
        form.onsubmit = (ev) => {
            ev.preventDefault(); if (!modalHandler) { return; }
            sb.disabled = true;
            Promise.resolve(modalHandler(form)).then((g) => {
                if (typeof g === "string" && g) { $("#modalGalat").textContent = g; sb.disabled = false; } else { modalObj.hide(); }
            }).catch((er) => { $("#modalGalat").textContent = er.message; sb.disabled = false; });
        };
        modalObj.show();
        setTimeout(() => { const f = el.querySelector("input:not([type=hidden]),select,textarea"); if (f) { f.focus(); } }, 300);
    };
    UI.konfirmasi = (pesan, label, kelas) => new Promise((ok) => {
        let ya = false; const el = document.getElementById("modalApp");
        const tutup = () => { el.removeEventListener("hidden.bs.modal", tutup); ok(ya); };
        el.addEventListener("hidden.bs.modal", tutup);
        UI.modal("Konfirmasi", "<p class=\"mb-0\">" + e(pesan) + "</p>", () => { ya = true; }, label || "Ya, lanjutkan", kelas || "btn-danger");
    });
    UI.tutupModal = () => { if (modalObj) { modalObj.hide(); } };

    /* ---------- notifikasi pesanan baru ---------- */
    let terakhir = null;
    const barusaya = () => { const s = sesi(); return s && s.peran === "penjahit" ? J.tabel("pesanan").filter((p) => p.id_penjahit === s.id_penjahit && p.notif_baca === 0) : []; };
    const perluIngat = () => UI.pesananSaya().filter((p) => (p.status === "Selesai" && p.hari != null && p.hari >= J.APP.hariPengingat));
    function segarkanNotif() {
        const baru = barusaya(), jml = $("#notifJml"), daftar = $("#notifDaftar");
        if (!jml) { return; }
        jml.textContent = baru.length; jml.classList.toggle("kosong", baru.length === 0);
        daftar.innerHTML = baru.length ? baru.map((p) => { const l = J.lengkap(p); return '<a class="notif-item" href="#/pesanan/nota/' + p.id_pesanan + '"><div class="t1">#' + p.id_pesanan + " " + e(l.pelanggan) + '</div><div class="t2">' + e(l.layanan) + " x" + p.jumlah + " | " + J.rupiah(p.total) + "</div></a>"; }).join("") : '<div class="notif-kosong">Tidak ada pesanan baru</div>';
        const b = $("#badgePesanan"); if (b) { b.textContent = baru.length; b.style.display = baru.length ? "" : "none"; }
        const g = $("#badgeIngat"); if (g) { const n = perluIngat().length; g.textContent = n; g.style.display = n ? "" : "none"; }
        if (terakhir !== null && baru.length > terakhir) { J.toast("Ada pesanan baru masuk."); }
        terakhir = baru.length;
    }
    UI.segarkanNotif = segarkanNotif;
    w.addEventListener("storage", (ev) => {
        if (ev.key !== "jahit.data.v1" || !ev.newValue) { return; }
        try { J.DB.d = JSON.parse(ev.newValue); } catch (x) { return; }
        segarkanNotif();
        if (/^\/(pesanan|dashboard)$/.test(UI.pathSekarang || "")) { UI.render(); }
    });

    /* ---------- kerangka ---------- */
    const MENU = {
        admin: [["/dashboard", "Dashboard", "bi-speedometer2"], ["/penjahit", "Penjahit", "bi-people"], ["/laporan", "Laporan", "bi-graph-up"], ["/ulasan", "Ulasan", "bi-star"]],
        penjahit: [["/dashboard", "Dashboard", "bi-speedometer2"], ["/pesanan", "Pesanan", "bi-bag", "badgePesanan"], ["/pengingat", "Pengingat WA", "bi-whatsapp", "badgeIngat"], ["/pelanggan", "Pelanggan", "bi-person-lines-fill"],
            ["/layanan", "Layanan Saya", "bi-scissors"], ["/model", "Model Katalog", "bi-images"], ["/ulasan", "Ulasan", "bi-star"], ["/laporan", "Laporan", "bi-graph-up"]],
    };
    UI.rutePeran = { "/dashboard": ["admin", "penjahit"], "/ulasan": ["admin", "penjahit"], "/laporan": ["admin", "penjahit"], "/akun": ["admin", "penjahit"], "/penjahit": ["admin"] };
    ["/pesanan", "/pengingat", "/pelanggan", "/layanan", "/model"].forEach((r) => { UI.rutePeran[r] = ["penjahit"]; });

    function tampilLogin() {
        $("#app").innerHTML = '<div class="login-bg"><div class="login-card"><div class="login-kiri"><div class="garis"><div class="login-logo"><i class="bi bi-scissors" aria-hidden="true"></i></div>'
            + "<h2>Rumah Jahit Aini</h2><p>Kelola pesanan, layanan, dan pelanggan Anda, atau pantau kinerja seluruh penjahit.</p></div></div>"
            + '<div class="login-kanan"><div class="pill-admin"><i class="bi bi-shield-check" aria-hidden="true"></i> Panel penjahit dan admin</div><h3>Masuk</h3><p class="text-muted">Masuk dengan akun penjahit atau admin untuk mengelola pesanan</p>'
            + '<div id="pesan"></div><form id="f" novalidate><div class="mb-3"><label class="form-label" for="u">Username</label><input id="u" class="form-control" autocomplete="username" required autofocus></div>'
            + '<div class="mb-3"><label class="form-label" for="p">Password</label><input id="p" type="password" class="form-control" autocomplete="current-password" required></div>'
            + '<button class="btn btn-masuk w-100" type="submit">Masuk</button></form>'
            + '<a href="../index.html" class="text-center small mt-4 text-decoration-none"><i class="bi bi-arrow-left" aria-hidden="true"></i> Kembali ke situs pelanggan</a></div></div></div>';
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const gagal = Number(sessionStorage.getItem("jahit.gagalStaf") || 0), waktu = Number(sessionStorage.getItem("jahit.gagalStafWaktu") || 0);
            if (gagal >= 5 && Date.now() - waktu < 300000) { UI.galat($("#pesan"), "Terlalu banyak percobaan. Coba lagi dalam beberapa menit."); return; }
            if (J.masukStaf($("#u").value, $("#p").value)) { sessionStorage.removeItem("jahit.gagalStaf"); w.location.hash = "#/dashboard"; mulai(); return; }
            sessionStorage.setItem("jahit.gagalStaf", String(gagal + 1)); sessionStorage.setItem("jahit.gagalStafWaktu", String(Date.now()));
            UI.galat($("#pesan"), "Username atau password salah.");
        });
    }

    function tampilKerangka() {
        const s = sesi(), m = MENU[s.peran];
        $("#app").innerHTML = '<aside class="sidebar offcanvas-lg offcanvas-start" tabindex="-1" id="sidebar" aria-label="Menu panel">'
            + '<div class="offcanvas-header d-lg-none justify-content-end"><button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" data-bs-target="#sidebar" aria-label="Tutup menu"></button></div>'
            + '<div class="offcanvas-body d-flex flex-column p-0"><a class="brand" href="#/dashboard"><span class="brand-icon"><i class="bi bi-scissors" aria-hidden="true"></i></span><span><span class="brand-nama d-block">Rumah Jahit Aini</span><span class="brand-sub">' + (s.peran === "admin" ? "Panel Admin" : "Panel Penjahit") + "</span></span></a>"
            + '<div class="grup">Menu</div><nav aria-label="Menu utama">' + m.map((x) => '<a class="nav-link" data-rute="' + x[0] + '" href="#' + x[0] + '"><i class="bi ' + x[2] + '" aria-hidden="true"></i> ' + x[1] + (x[3] ? '<span class="badge badge-notif" id="' + x[3] + '" style="display:none">0</span>' : "") + "</a>").join("") + "</nav>"
            + '<div class="mt-auto sidebar-bawah"><a class="text-decoration-none" style="color:inherit" href="../index.html"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Lihat situs pelanggan</a></div></div></aside>'
            + '<div class="app-main"><header class="topbar"><button class="btn btn-outline-secondary d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebar" aria-controls="sidebar" aria-label="Buka menu"><i class="bi bi-list" aria-hidden="true"></i></button>'
            + '<div class="sapaan">' + (s.peran === "penjahit" ? '<div class="dropdown notif-bel"><button class="btn-bel" type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-label="Pesanan baru"><i class="bi bi-bell" aria-hidden="true"></i><span class="jml kosong" id="notifJml">0</span></button>'
                + '<div class="dropdown-menu dropdown-menu-end notif-menu"><div class="notif-kepala">Pesanan baru</div><div id="notifDaftar"></div></div></div>' : "")
            + '<div class="dropdown"><button class="btn p-0 d-flex align-items-center gap-2 border-0" type="button" data-bs-toggle="dropdown" aria-label="Menu akun"><span class="avatar">' + e(J.huruf(s.nama)) + '</span><span class="fw-semibold d-none d-sm-inline">' + e(s.nama) + "</span></button>"
            + '<ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="#/akun"><i class="bi bi-key" aria-hidden="true"></i> Ganti password</a></li><li><button class="dropdown-item" type="button" id="btnReset"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Atur ulang data demo</button></li><li><button class="dropdown-item" type="button" id="btnKeluar"><i class="bi bi-box-arrow-right" aria-hidden="true"></i> Keluar</button></li></ul></div></div></header>'
            + '<main class="app-content" id="isi" tabindex="-1"></main></div>';
        $("#btnReset").addEventListener("click", () => UI.konfirmasi("Semua data di browser ini dikembalikan ke data awal. Pesanan, pelanggan, dan foto yang ditambahkan akan hilang.", "Atur ulang").then((ya) => { if (ya) { J.reset(); } }));
        $("#btnKeluar").addEventListener("click", () => { J.keluarStaf(); terakhir = null; w.location.hash = "#/"; mulai(); });
    }

    let kerangkaUntuk = null;
    function mulai() {
        const s = sesi();
        if (!s) { kerangkaUntuk = null; tampilLogin(); return; }
        if (kerangkaUntuk !== s.id_user) { tampilKerangka(); kerangkaUntuk = s.id_user; terakhir = null; }
        UI.render();
    }
    UI.render = function () {
        const s = sesi(); if (!s) { mulai(); return; }
        const h = (w.location.hash || "").replace(/^#/, "") || "/dashboard";
        const bagian = h.split("?"), path = bagian[0] === "/" ? "/dashboard" : bagian[0], q = {};
        new URLSearchParams(bagian[1] || "").forEach((v, k) => { q[k] = v; });
        UI.pathSekarang = path;
        const dasar = "/" + path.split("/")[1], parameter = path.split("/").slice(2);
        const isi = $("#isi");
        document.querySelectorAll("#sidebar [data-rute]").forEach((a) => { const on = a.getAttribute("data-rute") === dasar; a.classList.toggle("active", on); if (on) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); } });
        const izin = UI.rutePeran[dasar];
        if (!PV[dasar] || !izin) { isi.innerHTML = '<div class="alert alert-secondary">Halaman tidak ditemukan. <a href="#/dashboard" class="alert-link">Ke dashboard</a>.</div>'; return; }
        if (izin.indexOf(s.peran) < 0) { isi.innerHTML = '<div class="alert alert-warning">Halaman ini tidak tersedia untuk akun ' + e(s.peran) + '. <a href="#/dashboard" class="alert-link">Ke dashboard</a>.</div>'; return; }
        isi.innerHTML = "";
        PV[dasar](isi, parameter, q);
        J.tumpukTabel(isi); segarkanNotif();
        if (UI.fokus) { isi.focus({ preventScroll: true }); w.scrollTo(0, 0); } UI.fokus = true;
        const sb = document.getElementById("sidebar"); if (sb && sb.classList.contains("show") && w.bootstrap) { w.bootstrap.Offcanvas.getOrCreateInstance(sb).hide(); }
        const lama = $("#notifDaftar"); if (lama) { lama.onclick = (ev) => { const a = ev.target.closest("a"); if (a) { const id = Number(a.getAttribute("href").split("/").pop()); const p = J.cari("pesanan", "id_pesanan", id); if (p) { p.notif_baca = 1; J.simpan(); } } }; }
    };
    UI.mulai = mulai;
    w.addEventListener("hashchange", () => { if (sesi()) { UI.render(); } });

    /* ---------- dashboard ---------- */
    const kartu = (label, nilai, ket, href, kolom) => '<div class="' + (kolom || "col-6 col-lg-3") + '"><' + (href ? 'a href="' + href + '" class="text-decoration-none d-block h-100"' : "div") + ' class="card card-stat shadow-sm h-100"><div class="card-body"><div class="text-muted">' + label + '</div><div class="fs-3 fw-bold text-body">' + nilai + "</div>" + (ket ? '<div class="small text-muted">' + ket + "</div>" : "") + "</div></" + (href ? "a" : "div") + "></div>";
    const uangMasuk = (pj, bln) => J.tabel("pembayaran").filter((b) => b.tgl_bayar.slice(0, bln.length) === bln && (!pj || (J.cari("pesanan", "id_pesanan", b.id_pesanan) || {}).id_penjahit === pj)).reduce((s2, b) => s2 + b.jumlah, 0);
    UI.uangMasuk = uangMasuk;
    const bintangRata = (n) => '<span class="text-warning" aria-hidden="true">' + J.bintang(n) + "</span> " + n.toFixed(1).replace(".", ",");

    PV["/dashboard"] = function (isi) {
        const s = sesi(), admin = s.peran === "admin", pj = s.id_penjahit;
        const semua = J.semuaPesanan(), mine = admin ? semua : semua.filter((p) => p.id_penjahit === pj), ids = mine.map((p) => p.id_pesanan);
        const jmlPel = admin ? J.tabel("pelanggan").length : J.tabel("pelanggan").filter((pl) => pl.dibuat_oleh === pj || mine.some((p) => p.id_pelanggan === pl.id_pelanggan)).length;
        const jmlLay = admin ? J.tabel("layanan").length : J.tabel("layanan").filter((l) => l.id_penjahit === pj).length;
        const ul = J.tabel("ulasan").filter((u) => ids.indexOf(u.id_pesanan) >= 0), rata = ul.length ? ul.reduce((a, u) => a + u.bintang, 0) / ul.length : null;
        const pendapatan = J.tabel("pembayaran").filter((b) => ids.indexOf(b.id_pesanan) >= 0).reduce((a, b) => a + b.jumlah, 0), tagihan = mine.reduce((a, p) => a + p.total, 0), piutang = Math.max(tagihan - pendapatan, 0);
        const menunggu = mine.filter((p) => p.status === "Menunggu").length, proses = mine.filter((p) => p.status === "Proses").length;
        const ingat = mine.filter((p) => p.status === "Selesai" && p.hari != null && p.hari >= J.APP.hariPengingat).length;
        const tahun = J.hariIni().slice(0, 4);
        let kinerja = "", grafik = "";
        if (admin) {
            kinerja = '<h5 class="mb-2">Kinerja Setiap Penjahit</h5><div class="table-responsive mb-4"><table class="table table-bordered table-striped bg-white"><thead><tr><th>Penjahit</th><th>Total Pesanan</th><th>Menunggu</th><th>Proses</th><th>Selesai</th><th>Uang Masuk</th><th>Rating</th></tr></thead><tbody>'
                + (J.tabel("penjahit").length ? J.tabel("penjahit").map((p) => { const ps = semua.filter((x) => x.id_penjahit === p.id_penjahit), uu = J.tabel("ulasan").filter((u) => ps.some((x) => x.id_pesanan === u.id_pesanan)), r = uu.length ? uu.reduce((a, u) => a + u.bintang, 0) / uu.length : null;
                    return '<tr><td class="fw-semibold">' + e(p.nama) + "</td><td>" + ps.length + "</td><td>" + ps.filter((x) => x.status === "Menunggu").length + "</td><td>" + ps.filter((x) => x.status === "Proses").length + "</td><td>" + ps.filter((x) => x.status === "Selesai" || x.status === "Diambil").length + "</td><td>" + J.rupiah(uangMasuk(p.id_penjahit, "")) + "</td><td>" + (r === null ? "-" : bintangRata(r) + ' <span class="text-muted small">(' + uu.length + ")</span>") + "</td></tr>"; }).join("")
                    : '<tr><td colspan="7" class="text-center text-muted py-4">Belum ada penjahit.</td></tr>') + "</tbody></table></div>";
            const label = namaBulan.map((n) => n.slice(0, 3)), nilai = label.map((_, i) => uangMasuk(0, tahun + "-" + J.pad(i + 1)));
            grafik = '<div class="kartu-grafik mb-4"><h6>Pendapatan per Bulan, ' + tahun + '</h6><div class="sub">Uang masuk semua penjahit. Rincian per minggu dan per tahun ada di menu Laporan.</div>' + J.grafikBatang(label, nilai, "Pendapatan per bulan " + tahun) + "</div>";
        }
        isi.innerHTML = UI.judul("Dashboard", admin ? "Ringkasan seluruh penjahit di " + e(J.APP.nama) + "." : "Ringkasan pesanan yang Anda tangani.")
            + (!admin && menunggu > 0 ? '<div class="alert alert-warning d-flex flex-wrap align-items-center gap-2 d-print-none"><i class="bi bi-bag-plus-fill fs-5" aria-hidden="true"></i><span><strong>' + menunggu + ' pesanan</strong> menunggu konfirmasi dari Anda.</span><a href="#/pesanan?status=Menunggu" class="btn btn-primary btn-sm ms-auto">Lihat pesanan</a></div>' : "")
            + (!admin && ingat > 0 ? '<div class="alert alert-secondary d-flex flex-wrap align-items-center gap-2 d-print-none"><i class="bi bi-bell-fill text-danger fs-5" aria-hidden="true"></i><span><strong>' + ingat + " jahitan</strong> sudah selesai lebih dari " + J.APP.hariPengingat + ' hari tapi belum diambil pelanggan.</span><a href="#/pengingat" class="btn btn-wa btn-sm ms-auto"><i class="bi bi-whatsapp" aria-hidden="true"></i> Ingatkan lewat WA</a></div>' : "")
            + '<div class="row g-3 mb-3">' + kartu(admin ? "Pelanggan" : "Pelanggan Saya", jmlPel) + kartu(admin ? "Jenis Layanan" : "Layanan Saya", jmlLay) + (admin ? kartu("Penjahit", J.tabel("penjahit").length, "", "#/penjahit") : kartu("Pesanan", mine.length, "Menunggu: " + menunggu + ", Proses: " + proses))
            + kartu("Rating Pelayanan", rata === null ? "-" : rata.toFixed(1).replace(".", ",") + " / 5", ul.length + " ulasan", "#/ulasan") + "</div>"
            + '<div class="row g-3 mb-4">' + kartu("Total Pesanan", mine.length, "Menunggu: " + menunggu + ", Proses: " + proses, "", "col-md-4") + kartu("Uang Masuk", J.rupiah(pendapatan), "Belum dibayar: " + J.rupiah(piutang), "", "col-md-4") + kartu("Perlu Diingatkan", ingat, "Selesai, belum diambil", "", "col-md-4") + "</div>"
            + kinerja + grafik
            + '<div class="d-flex justify-content-between align-items-center mb-2"><h5 class="mb-0">Pesanan Terbaru</h5>' + (admin ? "" : '<a href="#/pesanan/tambah" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg" aria-hidden="true"></i> Pesanan Baru</a>') + "</div>"
            + '<div class="table-responsive"><table class="table table-bordered table-striped bg-white"><thead><tr><th>No. Pesanan</th><th>Tanggal</th><th>Pelanggan</th><th>Layanan</th>' + (admin ? "<th>Penjahit</th>" : "") + "<th>Total</th><th>Status</th></tr></thead><tbody>"
            + (mine.length ? mine.slice(0, 5).map((p) => '<tr><td class="fw-semibold">' + (admin ? "#" + p.id_pesanan : '<a href="#/pesanan/nota/' + p.id_pesanan + '" class="text-decoration-none">#' + p.id_pesanan + "</a>") + "</td><td>" + e(p.tgl_pesan) + "</td><td>" + e(p.pelanggan) + "</td><td>" + e(p.layanan) + "</td>" + (admin ? "<td>" + e(p.penjahit || "-") + "</td>" : "") + "<td>" + J.rupiah(p.total) + "</td><td>" + UI.badgeStatus(p.status) + "</td></tr>").join("")
                : '<tr><td colspan="' + (admin ? 7 : 6) + '" class="text-center text-muted py-4">Belum ada pesanan.</td></tr>') + "</tbody></table></div>";
    };

    /* ---------- ulasan ---------- */
    PV["/ulasan"] = function (isi, _p, q) {
        const s = sesi(), admin = s.peran === "admin";
        let filter = admin ? Number(q.penjahit || 0) : s.id_penjahit;
        if (admin && !J.cari("penjahit", "id_penjahit", filter)) { filter = 0; }
        const semua = J.semuaPesanan(), ps = semua.filter((p) => !filter || p.id_penjahit === filter);
        const daftar = J.tabel("ulasan").filter((u) => ps.some((p) => p.id_pesanan === u.id_pesanan)).sort((a, b) => b.id_ulasan - a.id_ulasan);
        const rata = daftar.length ? daftar.reduce((a, u) => a + u.bintang, 0) / daftar.length : null;
        const warnaBar = { 5: "#2e9d5b", 4: "#8bc34a", 3: "#f0b429", 2: "#f08a29", 1: "#e5484d" };
        let performa = "";
        if (admin) {
            performa = '<h5>Performa Setiap Penjahit</h5><div class="table-responsive mb-4"><table class="table table-bordered bg-white align-middle"><thead><tr><th>Penjahit</th><th>Rating</th><th>Ulasan</th><th style="min-width:170px">Sebaran bintang</th><th>5</th><th>4</th><th>3</th><th>2</th><th>1</th><th>Jahitan Selesai</th></tr></thead><tbody>'
                + (J.tabel("penjahit").length ? J.tabel("penjahit").map((p) => { const po = semua.filter((x) => x.id_penjahit === p.id_penjahit), uu = J.tabel("ulasan").filter((u) => po.some((x) => x.id_pesanan === u.id_pesanan)), r = uu.length ? uu.reduce((a, u) => a + u.bintang, 0) / uu.length : null, n = (b) => uu.filter((u) => u.bintang === b).length;
                    return '<tr><td class="fw-semibold"><a class="text-decoration-none" href="#/ulasan?penjahit=' + p.id_penjahit + '">' + e(p.nama) + "</a></td><td>" + (r === null ? "-" : bintangRata(r)) + "</td><td>" + uu.length + "</td><td>"
                        + (uu.length ? '<div class="bar-bintang" title="5 bintang sampai 1 bintang">' + [5, 4, 3, 2, 1].map((b) => '<span style="width:' + (n(b) * 100 / uu.length).toFixed(1) + "%;background:" + warnaBar[b] + '"></span>').join("") + "</div>" : '<span class="text-muted small">Belum ada ulasan</span>') + "</td>"
                        + [5, 4, 3, 2, 1].map((b) => "<td>" + n(b) + "</td>").join("") + "<td>" + po.filter((x) => x.status === "Selesai" || x.status === "Diambil").length + "</td></tr>"; }).join("")
                    : '<tr><td colspan="10" class="text-center text-muted py-4">Belum ada penjahit.</td></tr>') + "</tbody></table></div>"
                + '<div class="d-flex flex-wrap align-items-center gap-2 mb-3"><h5 class="mb-0 me-2">Daftar Ulasan</h5><label class="visually-hidden" for="fp">Filter penjahit</label><select id="fp" class="form-select w-auto"><option value="0">Semua penjahit</option>' + J.tabel("penjahit").map((d) => '<option value="' + d.id_penjahit + '"' + (filter === d.id_penjahit ? " selected" : "") + ">" + e(d.nama) + "</option>").join("") + "</select></div>";
        }
        isi.innerHTML = '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><div><h3 class="mb-0">' + (admin ? "Ulasan dan Performa Penjahit" : "Ulasan Pelanggan Saya") + '</h3><div class="text-muted small">' + (admin ? "Pantau penilaian pelanggan untuk setiap penjahit" : "Penilaian dari pelanggan yang pesanannya Anda kerjakan") + "</div></div>"
            + '<div class="fs-5">Rata-rata: ' + (rata === null ? '<span class="text-warning">-</span>' : bintangRata(rata)) + ' <span class="text-muted fs-6">(' + daftar.length + " ulasan)</span></div></div>" + performa
            + '<div class="table-responsive"><table class="table table-bordered table-striped bg-white align-middle"><thead><tr><th>Tanggal</th><th>Pesanan</th><th>Pelanggan</th>' + (admin ? "<th>Penjahit</th>" : "") + "<th>Bintang</th><th>Keterangan</th><th>Foto</th>" + (admin ? "<th>Aksi</th>" : "") + "</tr></thead><tbody>"
            + (daftar.length ? daftar.map((u) => { const p = ps.find((x) => x.id_pesanan === u.id_pesanan);
                return "<tr><td>" + e(u.tgl_ulasan) + "</td><td>#" + u.id_pesanan + ' <span class="text-muted small">' + e(p.layanan) + "</span></td><td>" + e(p.pelanggan) + "</td>" + (admin ? "<td>" + e(p.penjahit || "-") + "</td>" : "") + '<td class="text-warning text-nowrap" aria-label="' + u.bintang + ' bintang">' + J.bintang(u.bintang) + "</td><td>" + e(u.komentar) + "</td><td>"
                    + (u.foto ? '<a href="' + e(J.srcGambar(u.foto)) + '" target="_blank" rel="noopener"><img src="' + e(J.srcGambar(u.foto)) + '" alt="Foto ulasan" class="foto-ulasan-kecil"></a>' : '<span class="text-muted small">-</span>') + "</td>" + (admin ? '<td><button class="btn btn-sm btn-danger" data-hapus="' + u.id_ulasan + '">Hapus</button></td>' : "") + "</tr>"; }).join("")
                : '<tr><td colspan="' + (admin ? 8 : 6) + '" class="text-center">Belum ada ulasan.</td></tr>') + "</tbody></table></div>";
        const fp = $("#fp"); if (fp) { fp.addEventListener("change", () => J.tuju("#/ulasan" + (Number(fp.value) ? "?penjahit=" + fp.value : ""))); }
        isi.querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => UI.konfirmasi("Hapus ulasan ini?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("ulasan", (u) => u.id_ulasan === Number(b.dataset.hapus)); J.simpan(); J.toast("Ulasan dihapus."); UI.render(); } })));
    };

    /* ---------- ganti password ---------- */
    PV["/akun"] = function (isi) {
        isi.innerHTML = UI.judul("Ganti Password") + '<div class="kotak-seksi" style="max-width:480px"><div id="pesan"></div><form id="f" novalidate>'
            + '<div class="mb-3"><label class="form-label" for="lama">Password lama</label><input id="lama" type="password" class="form-control" autocomplete="current-password" required></div>'
            + '<div class="mb-3"><label class="form-label" for="baru">Password baru</label><input id="baru" type="password" class="form-control" autocomplete="new-password" minlength="6" required><div class="form-text">Minimal 6 karakter</div></div>'
            + '<div class="mb-3"><label class="form-label" for="ulang">Ulangi password baru</label><input id="ulang" type="password" class="form-control" autocomplete="new-password" required></div><button class="btn btn-primary" type="submit">Simpan password</button></form></div>';
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const u = J.cari("users", "id_user", sesi().id_user), g = $("#pesan");
            if (u.password !== J.sandi($("#lama").value)) { UI.galat(g, "Password lama salah."); return; }
            if ($("#baru").value.length < 6) { UI.galat(g, "Password baru minimal 6 karakter."); return; }
            if ($("#baru").value !== $("#ulang").value) { UI.galat(g, "Ulangi password tidak sama."); return; }
            u.password = J.sandi($("#baru").value); J.simpan(); J.toast("Password berhasil diganti."); $("#f").reset(); g.innerHTML = "";
        });
    };
})(window);
