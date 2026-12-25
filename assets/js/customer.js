/* customer.js : situs pelanggan (beranda, katalog, pesan, lacak, masuk, daftar) */
(function (w) {
    "use strict";
    const J = w.Jahit, e = J.esc;
    const isi = document.getElementById("isi");
    const $ = (s, a) => (a || document).querySelector(s);
    const kirimPesan = (el, teks, jenis) => { el.innerHTML = teks ? '<div class="alert alert-' + (jenis || "danger") + '" role="alert">' + e(teks) + "</div>" : ""; };

    /* ---------- bagian umum ---------- */
    function akunNav() {
        const p = J.pelangganLogin();
        $("#akunNav").innerHTML = p
            ? '<span class="text-white small"><i class="bi bi-person-circle" aria-hidden="true"></i> ' + e(p.nama) + '</span><button class="btn btn-outline-light btn-sm" id="btnKeluar" type="button">Keluar</button>'
            : '<a class="btn btn-outline-light btn-sm" href="#/masuk">Masuk</a><a class="btn btn-light btn-sm" href="#/daftar">Daftar</a>';
        const k = $("#btnKeluar");
        if (k) { k.addEventListener("click", () => { J.keluarPelanggan(); akunNav(); J.tuju("#/"); }); }
    }
    function tandaiMenu(path) {
        document.querySelectorAll("[data-rute]").forEach((a) => {
            const r = a.getAttribute("data-rute");
            const aktif = r === "/" ? path === "/" : path.indexOf(r) === 0;
            a.classList.toggle("active", aktif);
            if (aktif) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); }
        });
    }
    function wajibMasuk(balik) {
        if (J.pelangganLogin()) { return true; }
        sessionStorage.setItem("jahit.balik", balik);
        sessionStorage.setItem("jahit.infoMasuk", "Silakan masuk atau daftar akun dulu.");
        J.tuju("#/masuk");
        return false;
    }
    const bagianJudul = (t) => '<div class="bagian-judul"><h4 class="mb-0">' + e(t) + "</h4></div>";

    /* ---------- beranda ---------- */
    function beranda() {
        const penjahit = J.tabel("penjahit").map((p) => {
            const pes = J.tabel("pesanan").filter((x) => x.id_penjahit === p.id_penjahit);
            const ul = J.tabel("ulasan").filter((u) => pes.some((x) => x.id_pesanan === u.id_pesanan));
            const rata = ul.length ? ul.reduce((s, u) => s + u.bintang, 0) / ul.length : null;
            return { p: p, selesai: pes.filter((x) => x.status === "Selesai" || x.status === "Diambil").length, rata: rata, jml: ul.length };
        });
        const barisLayanan = J.tabel("layanan").map((l) => { const pj = J.cari("penjahit", "id_penjahit", l.id_penjahit); return { l: l, pj: pj ? pj.nama : "-" }; })
            .sort((x, y) => x.pj.localeCompare(y.pj) || x.l.id_layanan - y.l.id_layanan);
        const foto = []; const sudah = {};
        J.tabel("model_referensi").forEach((m) => { if (!sudah[m.id_layanan] && foto.length < 3) { sudah[m.id_layanan] = 1; foto.push(m); } });
        const ulasan = J.tabel("ulasan").slice().sort((a, b) => b.id_ulasan - a.id_ulasan).slice(0, 3).map((u) => {
            const p = J.cari("pesanan", "id_pesanan", u.id_pesanan); const pel = p && J.cari("pelanggan", "id_pelanggan", p.id_pelanggan);
            const pj = p && p.id_penjahit && J.cari("penjahit", "id_penjahit", p.id_penjahit);
            return { u: u, pel: pel ? pel.nama : "Pelanggan", pj: pj ? pj.nama : "" };
        });
        isi.innerHTML = '<section class="hero mb-5"' + (foto.length ? "" : ' style="grid-template-columns:1fr"') + '><div class="hero-teks"><h1>Jahit rapi, pesan mudah</h1>'
            + '<p>Pilih model, pilih penjahit favoritmu, lalu pantau jahitanmu dari rumah.</p><div class="d-flex flex-wrap gap-2">'
            + '<a href="#/pesan" class="btn btn-light btn-lg"><i class="bi bi-scissors" aria-hidden="true"></i> Pesan Jahitan</a>'
            + '<a href="#/lacak" class="btn btn-outline-light btn-lg"><i class="bi bi-search" aria-hidden="true"></i> Pesanan Saya</a></div></div>'
            + (foto.length ? '<div class="hero-foto">' + foto.map((f, i) => '<img src="' + e(J.srcGambar(f.gambar)) + '" alt="' + e(f.judul) + '" width="400" height="500"' + (i ? ' loading="lazy"' : "") + ">").join("") + "</div>" : "")
            + "</section>"
            + '<div class="row g-4 mb-2">' + [["Pilih model", "dari katalog atau kirim fotomu"], ["Daftar dan pesan", "buat akun, pilih penjahit, kirim"], ["Lacak progres", "lewat akunmu di Pesanan Saya"], ["Beri ulasan", "bintang untuk pelayananmu"]]
                .map((s, i) => '<div class="col-6 col-md-3 langkah-cara"><div class="nomor">' + (i + 1) + '</div><div class="fw-semibold">' + s[0] + '</div><div class="small text-muted">' + s[1] + "</div></div>").join("") + "</div>"
            + bagianJudul("Penjahit Kami") + '<p class="text-muted">Setiap penjahit punya keahlian dan layanan sendiri. Pilih yang paling cocok buatmu.</p><div class="row g-3 mb-4">'
            + penjahit.map((x) => '<div class="col-md-4"><div class="card shadow-sm h-100 kartu-penjahit"><div class="card-body text-center p-4"><div class="avatar mx-auto mb-3">' + e(J.huruf(x.p.nama)) + '</div>'
                + '<h5 class="mb-1">' + e(x.p.nama) + '</h5><div class="text-muted mb-2">' + x.selesai + ' jahitan selesai</div>'
                + '<div class="text-warning fs-5" aria-hidden="true">' + (x.rata === null ? "" : J.bintang(x.rata)) + '</div><div class="small text-muted mb-2">'
                + (x.rata === null ? "Belum ada ulasan" : x.rata.toFixed(1).replace(".", ",") + " dari " + x.jml + " ulasan") + '</div>'
                + '<div class="small mb-3">' + e(J.tabel("layanan").filter((l) => l.id_penjahit === x.p.id_penjahit).map((l) => l.nama_layanan).join(", ") || "-") + '</div>'
                + '<a href="#/pesan?penjahit=' + x.p.id_penjahit + '" class="btn btn-sm btn-primary">Pesan ke ' + e(x.p.nama) + "</a></div></div></div>").join("") + "</div>"
            + bagianJudul("Layanan dan Harga") + '<div class="table-responsive mb-4"><table class="table table-bordered bg-white"><thead><tr><th>Layanan</th><th>Penjahit</th><th>Harga</th><th>Estimasi</th></tr></thead><tbody>'
            + barisLayanan.map((m) => "<tr><td class=\"fw-semibold\">" + e(m.l.nama_layanan) + "</td><td>" + e(m.pj) + "</td><td>mulai " + J.rupiah(m.l.harga) + "</td><td>" + m.l.estimasi_hari + " hari</td></tr>").join("") + "</tbody></table></div>"
            + bagianJudul("Kata Pelanggan") + '<div class="row g-3">'
            + (ulasan.length ? ulasan.map((x) => '<div class="col-md-4"><div class="card shadow-sm h-100"><div class="card-body"><div class="text-warning fs-5" aria-label="' + x.u.bintang + ' dari 5 bintang">' + J.bintang(x.u.bintang) + "</div>"
                + "<p class=\"mb-2\">“" + e(x.u.komentar) + "”</p>" + (x.u.foto ? '<img src="' + e(J.srcGambar(x.u.foto)) + '" alt="Foto ulasan" class="foto-ulasan mb-2" loading="lazy">' : "")
                + '<div class="small text-muted">' + e(x.pel) + (x.pj ? " | Penjahit: " + e(x.pj) : "") + "</div></div></div></div>").join("") : '<div class="col-12 text-muted">Belum ada ulasan.</div>') + "</div>";
    }

    /* ---------- katalog ---------- */
    function katalog(_, q) {
        const idl = Number(q.layanan || 0);
        const lay = J.tabel("layanan").filter((l) => J.tabel("model_referensi").some((m) => m.id_layanan === l.id_layanan));
        const daftar = J.tabel("model_referensi").filter((m) => !idl || m.id_layanan === idl);
        isi.innerHTML = '<div class="mb-3"><h3 class="mb-1">Katalog Model</h3><div class="text-muted">Pilih model yang kamu suka, lalu tekan Pesan model ini</div></div>'
            + '<div class="d-flex flex-wrap gap-2 mb-4"><a href="#/katalog" class="btn btn-sm ' + (!idl ? "btn-primary" : "btn-outline-primary") + '">Semua</a>'
            + lay.map((l) => { const pj = J.cari("penjahit", "id_penjahit", l.id_penjahit); return '<a href="#/katalog?layanan=' + l.id_layanan + '" class="btn btn-sm ' + (idl === l.id_layanan ? "btn-primary" : "btn-outline-primary") + '">' + e(l.nama_layanan) + " - " + e(pj ? pj.nama : "?") + "</a>"; }).join("") + "</div>"
            + '<div class="row g-3">' + (daftar.length ? daftar.map((m) => {
                const l = J.cari("layanan", "id_layanan", m.id_layanan), pj = J.cari("penjahit", "id_penjahit", l.id_penjahit);
                return '<div class="col-6 col-md-4 col-lg-3"><div class="card shadow-sm h-100"><img src="' + e(J.srcGambar(m.gambar)) + '" class="card-img-top foto-model" alt="' + e(m.judul) + '" loading="lazy">'
                    + '<div class="card-body p-3 d-flex flex-column"><div class="fw-semibold">' + e(m.judul) + '</div><div class="small text-muted mb-3">' + e(l.nama_layanan) + " | mulai " + J.rupiah(l.harga) + "<br>Penjahit: " + e(pj ? pj.nama : "-") + "</div>"
                    + '<a class="btn btn-sm btn-primary mt-auto align-self-start" href="#/pesan?penjahit=' + l.id_penjahit + "&layanan=" + m.id_layanan + "&model=" + m.id_model + '">Pesan model ini</a></div></div></div>';
            }).join("") : '<div class="col-12"><div class="alert alert-secondary">Belum ada model.</div></div>') + "</div>";
    }

    /* ---------- masuk dan daftar ---------- */
    function masuk() {
        if (J.pelangganLogin()) { J.tuju("#/pesan"); return; }
        const info = sessionStorage.getItem("jahit.infoMasuk") || ""; sessionStorage.removeItem("jahit.infoMasuk");
        isi.innerHTML = '<div class="kotak-seksi" style="max-width:460px;margin:1.5rem auto"><div class="judul"><i class="bi bi-box-arrow-in-right" aria-hidden="true"></i> Masuk Akun Pelanggan</div>'
            + '<div id="pesan">' + (info ? '<div class="alert alert-info">' + e(info) + "</div>" : "") + '</div><form id="f" novalidate>'
            + '<div class="mb-3"><label class="form-label" for="telepon">Nomor HP / WhatsApp</label><input type="tel" id="telepon" class="form-control" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" required autofocus></div>'
            + '<div class="mb-3"><label class="form-label" for="password">Password</label><input type="password" id="password" class="form-control" autocomplete="current-password" required></div>'
            + '<button class="btn btn-primary w-100" type="submit">Masuk</button></form>'
            + '<div class="text-center mt-3 small">Belum punya akun? <a href="#/daftar">Daftar di sini</a></div>'
            + '<div class="text-center mt-2 small text-muted">Akun contoh: 081234567890, password admin123</div></div>';
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const gagal = Number(sessionStorage.getItem("jahit.gagal") || 0), waktu = Number(sessionStorage.getItem("jahit.gagalWaktu") || 0);
            if (gagal >= 5 && Date.now() - waktu < 300000) { kirimPesan($("#pesan"), "Terlalu banyak percobaan. Coba lagi dalam beberapa menit."); return; }
            const p = J.masukPelanggan($("#telepon").value, $("#password").value);
            if (!p) { sessionStorage.setItem("jahit.gagal", String(gagal + 1)); sessionStorage.setItem("jahit.gagalWaktu", String(Date.now())); kirimPesan($("#pesan"), "Nomor HP atau password salah."); return; }
            sessionStorage.removeItem("jahit.gagal");
            const balik = sessionStorage.getItem("jahit.balik") || "#/pesan"; sessionStorage.removeItem("jahit.balik");
            akunNav(); J.tuju(balik);
        });
    }
    function daftar() {
        if (J.pelangganLogin()) { J.tuju("#/pesan"); return; }
        isi.innerHTML = '<div class="kotak-seksi" style="max-width:520px;margin:1.5rem auto"><div class="judul"><i class="bi bi-person-plus" aria-hidden="true"></i> Daftar Akun Pelanggan</div><div id="pesan"></div><form id="f" novalidate>'
            + '<div class="mb-3"><label class="form-label" for="nama">Nama lengkap</label><input id="nama" class="form-control" maxlength="100" autocomplete="name" required autofocus></div>'
            + '<div class="mb-3"><label class="form-label" for="telepon">Nomor HP / WhatsApp</label><input type="tel" id="telepon" class="form-control" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" required><div class="form-text">Dipakai untuk masuk dan dihubungi penjahit.</div></div>'
            + '<div class="mb-3"><label class="form-label" for="alamat">Alamat</label><textarea id="alamat" class="form-control" rows="2" maxlength="250"></textarea></div>'
            + '<div class="row g-3 mb-3"><div class="col-sm-6"><label class="form-label" for="password">Password</label><input type="password" id="password" class="form-control" autocomplete="new-password" minlength="6" required><div class="form-text">Minimal 6 karakter</div></div>'
            + '<div class="col-sm-6"><label class="form-label" for="ulang">Ulangi password</label><input type="password" id="ulang" class="form-control" autocomplete="new-password" required></div></div>'
            + '<button class="btn btn-primary w-100" type="submit">Daftar</button></form><div class="text-center mt-3 small">Sudah punya akun? <a href="#/masuk">Masuk</a></div></div>';
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const nama = $("#nama").value.trim(), hp = J.normTelepon($("#telepon").value), alamat = $("#alamat").value.trim(), pw = $("#password").value;
            let g = "";
            if (!nama) { g = "Nama wajib diisi."; } else if (hp.length < 9 || hp.length > 15) { g = "Nomor HP tidak valid."; }
            else if (pw.length < 6) { g = "Password minimal 6 karakter."; } else if (pw !== $("#ulang").value) { g = "Ulangi password tidak sama."; }
            if (g) { kirimPesan($("#pesan"), g); return; }
            const ada = J.tabel("pelanggan").find((p) => J.normTelepon(p.telepon) === hp);
            let pel;
            if (ada && ada.password) { kirimPesan($("#pesan"), "Nomor HP ini sudah punya akun. Silakan masuk."); return; }
            if (ada) { ada.password = J.sandi(pw); if (alamat) { ada.alamat = alamat; } pel = ada; J.simpan(); }
            else { pel = J.tambah("pelanggan", "id_pelanggan", { nama: nama, telepon: hp, alamat: alamat, password: J.sandi(pw), dibuat_oleh: null }); }
            localStorage.setItem("jahit.pelanggan", String(pel.id_pelanggan));
            akunNav(); J.toast("Akun berhasil dibuat. Selamat datang, " + pel.nama + ".");
            const balik = sessionStorage.getItem("jahit.balik") || "#/pesan"; sessionStorage.removeItem("jahit.balik"); J.tuju(balik);
        });
    }

    /* ---------- pesan jahitan ---------- */
    function pesan(_, q) {
        const balik = "#/pesan" + (w.location.hash.indexOf("?") > 0 ? w.location.hash.slice(w.location.hash.indexOf("?")) : "");
        if (!wajibMasuk(balik)) { return; }
        const pel = J.pelangganLogin();
        let idl = Number(q.layanan || 0), idm = Number(q.model || 0), idpj = Number(q.penjahit || 0);
        if (idm && !idl) { const m = J.cari("model_referensi", "id_model", idm); if (m) { idl = m.id_layanan; } }
        if (!idpj && idl) { const ly0 = J.cari("layanan", "id_layanan", idl); if (ly0) { idpj = ly0.id_penjahit; } }
        const lay = J.tabel("layanan");
        isi.innerHTML = '<div class="mb-3"><h3 class="mb-1">Pesan Jahitan</h3><div class="text-muted">Pilih penjahit, layanan dan model, lalu kirim. Pesananmu langsung masuk ke penjahit yang kamu pilih.</div></div>'
            + '<form id="f" novalidate><div class="row g-4"><div class="col-lg-7">'
            + '<div class="kotak-seksi"><div class="judul"><i class="bi bi-person-workspace" aria-hidden="true"></i> Penjahit dan layanan</div><div class="row g-3">'
            + '<div class="col-md-6"><label class="form-label" for="pj">Penjahit</label><select id="pj" class="form-select" required><option value="">-- Pilih penjahit --</option>'
            + J.tabel("penjahit").map((p) => '<option value="' + p.id_penjahit + '"' + (p.id_penjahit === idpj ? " selected" : "") + ">" + e(p.nama) + "</option>").join("") + '</select><div class="form-text">Semua penjahit melayani seluruh menu layanan yang sama.</div></div>'
            + '<div class="col-md-6"><label class="form-label" for="ly">Layanan</label><select id="ly" class="form-select" required><option value="">-- Pilih layanan --</option>'
            + lay.map((l) => '<option value="' + l.id_layanan + '"' + (l.id_layanan === idl ? " selected" : "") + ">" + e(l.nama_layanan) + " (" + J.rupiah(l.harga) + ")</option>").join("") + "</select></div>"
            + '<div class="col-md-4"><label class="form-label" for="jml">Jumlah</label><input type="number" id="jml" class="form-control" min="1" max="50" value="1" required></div>'
            + '<div class="col-md-8"><label class="form-label" for="cat">Catatan</label><input id="cat" class="form-control" maxlength="255" placeholder="Warna, ukuran, atau permintaan lain"></div></div></div>'
            + '<div class="kotak-seksi"><div class="judul"><i class="bi bi-images" aria-hidden="true"></i> Model</div><div id="modelWadah" class="text-muted small">Pilih layanan dulu untuk melihat model.</div>'
            + '<hr><label class="form-label" for="ref">Atau kirim foto/sketsa modelmu sendiri</label><input type="file" id="ref" class="form-control" accept="image/*"><div class="form-text">JPG, PNG, atau WEBP. Foto dikecilkan otomatis.</div><div id="refPrev" class="mt-2"></div></div></div>'
            + '<div class="col-lg-5"><div class="kotak-seksi"><div class="judul"><i class="bi bi-receipt" aria-hidden="true"></i> Ringkasan</div><div class="ringkasan-bayar mb-3"><div class="d-flex justify-content-between"><span>Harga satuan</span><span id="rHarga">-</span></div>'
            + '<div class="d-flex justify-content-between"><span>Jumlah</span><span id="rJml">1</span></div><hr class="my-2"><div class="d-flex justify-content-between fw-semibold"><span>Perkiraan total</span><span id="rTotal">Rp0</span></div></div>'
            + '<div class="small text-muted mb-3">Total akhir bisa berubah bila ada biaya tambahan yang disepakati dengan penjahit. Pemesan: <strong>' + e(pel.nama) + '</strong>.</div><div id="pesan"></div>'
            + '<button class="btn btn-primary w-100" type="submit"><i class="bi bi-send" aria-hidden="true"></i> Kirim pesanan</button></div></div></div></form>';
        const sel = { model: idm, ref: "" };
        const hitung = () => {
            const l = J.cari("layanan", "id_layanan", $("#ly").value || 0), n = Math.max(1, Number($("#jml").value) || 1);
            $("#rHarga").textContent = l ? J.rupiah(l.harga) : "-"; $("#rJml").textContent = n; $("#rTotal").textContent = l ? J.rupiah(l.harga * n) : "Rp0";
        };
        const gambarModel = () => {
            const id = Number($("#ly").value || 0), w2 = $("#modelWadah");
            const daftar = J.tabel("model_referensi").filter((m) => m.id_layanan === id);
            if (!id) { w2.innerHTML = "Pilih layanan dulu untuk melihat model."; return; }
            if (!daftar.length) { w2.innerHTML = "Belum ada model untuk layanan ini. Kamu bisa mengirim fotomu sendiri."; return; }
            w2.innerHTML = '<div class="row g-2">' + daftar.map((m) => '<div class="col-6 col-md-4"><label class="card pilih-model h-100"><input type="radio" name="model" value="' + m.id_model + '" class="visually-hidden"' + (m.id_model === sel.model ? " checked" : "") + '>'
                + '<img src="' + e(J.srcGambar(m.gambar)) + '" class="card-img-top foto-model" alt="" loading="lazy"><div class="card-body p-2 small fw-semibold">' + e(m.judul) + "</div></label></div>").join("") + "</div>"
                + '<div class="mt-2"><button type="button" class="btn btn-sm btn-outline-secondary" id="tanpaModel">Tanpa model katalog</button></div>';
            w2.querySelectorAll('input[name="model"]').forEach((r) => r.addEventListener("change", () => { sel.model = Number(r.value); }));
            $("#tanpaModel").addEventListener("click", () => { sel.model = 0; w2.querySelectorAll("input").forEach((r) => { r.checked = false; }); });
        };
        $("#ly").addEventListener("change", () => { if (!J.cari("model_referensi", "id_model", sel.model) || J.cari("model_referensi", "id_model", sel.model).id_layanan !== Number($("#ly").value)) { sel.model = 0; } gambarModel(); hitung(); });
        $("#jml").addEventListener("input", hitung);
        $("#ref").addEventListener("change", () => {
            const f = $("#ref").files[0]; $("#refPrev").innerHTML = "";
            if (!f) { sel.ref = ""; return; }
            J.bacaGambar(f, 800).then((d) => { sel.ref = d; $("#refPrev").innerHTML = '<img src="' + d + '" alt="Foto referensi" class="foto-ulasan">'; }).catch((er) => { $("#ref").value = ""; sel.ref = ""; kirimPesan($("#pesan"), er.message); });
        });
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const pj = Number($("#pj").value), ly = Number($("#ly").value), n = Number($("#jml").value);
            let g = "";
            if (!J.cari("penjahit", "id_penjahit", pj)) { g = "Silakan pilih penjahit."; } else if (!J.cari("layanan", "id_layanan", ly)) { g = "Silakan pilih layanan."; }
            else if (!(n >= 1 && n <= 50)) { g = "Jumlah harus 1 sampai 50."; } else if (!sel.model && !sel.ref) { g = "Pilih model dari katalog atau kirim foto modelmu."; }
            if (g) { kirimPesan($("#pesan"), g); return; }
            const p = J.buatPesanan({ id_pelanggan: pel.id_pelanggan, id_layanan: ly, id_penjahit: pj, id_model: sel.model || null, gambar_referensi: sel.ref || null, jumlah: n, catatan: $("#cat").value.trim(), status: "Menunggu", online: true }, "Pelanggan (online)");
            isi.innerHTML = '<div class="kotak-seksi text-center" style="max-width:520px;margin:1.5rem auto"><div class="ikon-sukses mx-auto mb-3"><i class="bi bi-check2-circle" aria-hidden="true"></i></div>'
                + '<h4>Pesanan terkirim</h4><p class="text-muted">Nomor pesanan kamu <strong>#' + p.id_pesanan + '</strong>. Penjahit akan segera mengonfirmasi, kamu bisa memantaunya di Pesanan Saya.</p>'
                + '<div class="d-flex justify-content-center flex-wrap gap-2"><a href="#/lacak" class="btn btn-primary">Lihat pesanan saya</a><a href="#/pesan" class="btn btn-outline-primary">Pesan lagi</a></div></div>';
        });
        gambarModel(); hitung();
    }

    /* ---------- pesanan saya ---------- */
    const badgeStatus = (st) => '<span class="badge bg-' + J.warnaStatus(st) + '">' + e(st) + "</span>";
    function lacak() {
        if (!wajibMasuk("#/lacak")) { return; }
        const pel = J.pelangganLogin();
        const daftar = J.semuaPesanan().filter((p) => p.id_pelanggan === pel.id_pelanggan);
        isi.innerHTML = '<div class="mb-3"><h3 class="mb-1">Pesanan Saya</h3><div class="text-muted">Pantau progres jahitanmu dan beri ulasan setelah selesai.</div></div>'
            + '<div class="d-flex justify-content-end mb-2"><a href="#/pesan" class="btn btn-primary btn-sm"><i class="bi bi-scissors" aria-hidden="true"></i> Pesan Jahitan Baru</a></div>'
            + '<div class="table-responsive"><table class="table table-bordered table-striped bg-white align-middle"><thead><tr><th>No.</th><th>Tanggal</th><th>Layanan</th><th>Penjahit</th><th>Total</th><th>Status</th><th><span class="visually-hidden">Aksi</span></th></tr></thead><tbody>'
            + (daftar.length ? daftar.map((p) => '<tr><td class="fw-semibold">#' + p.id_pesanan + '</td><td class="text-nowrap">' + J.tglIndo(p.tgl_pesan) + "</td><td>" + e(p.layanan) + "</td><td>" + e(p.penjahit || "-") + "</td><td>" + J.rupiah(p.total) + "</td><td>" + badgeStatus(p.status) + '</td><td><a class="btn btn-sm btn-primary" href="#/lacak/' + p.id_pesanan + '">Detail</a></td></tr>').join("")
                : '<tr><td colspan="7" class="text-center text-muted py-4">Kamu belum punya pesanan. <a href="#/pesan">Pesan sekarang</a>.</td></tr>') + "</tbody></table></div>";
    }
    function lacakDetail(params) {
        const id = Number(params[0]);
        if (!wajibMasuk("#/lacak/" + id)) { return; }
        const pel = J.pelangganLogin(), p0 = J.cari("pesanan", "id_pesanan", id);
        if (!p0 || p0.id_pelanggan !== pel.id_pelanggan) { isi.innerHTML = '<div class="alert alert-danger">Pesanan tidak ditemukan atau bukan milikmu. <a href="#/lacak" class="alert-link">Kembali ke daftar pesanan</a>.</div>'; return; }
        const p = J.lengkap(p0), posisi = J.STATUS.indexOf(p.status);
        const opr = J.tabel("oper_pesanan").filter((o) => o.id_pesanan === id).sort((a, b) => a.id_oper - b.id_oper);
        const biaya = J.tabel("biaya_tambahan").filter((b) => b.id_pesanan === id), bayar = J.tabel("pembayaran").filter((b) => b.id_pesanan === id).sort((a, b) => a.id_bayar - b.id_bayar);
        const uk = J.tabel("ukuran_pesanan").find((u) => u.id_pesanan === id), nm = (x) => { const q = J.cari("penjahit", "id_penjahit", x); return q ? q.nama : "?"; };
        const adaFoto = p.model || p.gambar_referensi;
        const ukTabel = uk ? J.UKURAN.filter((u) => uk[u[0]] != null) : [];
        const bolehUlas = (p.status === "Selesai" || p.status === "Diambil") && !p.ulasan;
        isi.innerHTML = '<a href="#/lacak" class="text-decoration-none small"><i class="bi bi-arrow-left" aria-hidden="true"></i> Kembali ke daftar pesanan</a>'
            + '<div class="card shadow-sm my-3" style="max-width:720px"><div class="card-body"><h5>Pesanan #' + id + " atas nama " + e(p.pelanggan) + '</h5><div class="langkah my-3" aria-label="Status pesanan: ' + e(p.status) + '">' + J.STATUS.map((s, k) => '<div class="' + (k <= posisi ? "selesai" : "") + '">' + s + "</div>").join("") + "</div>"
            + '<div class="row"><div class="col-md-' + (adaFoto ? "8" : "12") + '"><table class="table table-sm tanpa-tumpuk"><tbody>'
            + '<tr><td width="170">Tanggal pesan</td><td>' + J.tglIndo(p.tgl_pesan) + "</td></tr><tr><td>Layanan</td><td>" + e(p.layanan) + " x " + p.jumlah + "</td></tr>"
            + "<tr><td>Penjahit</td><td>" + e(p.penjahit || "Belum ditentukan") + opr.map((o) => '<div class="small text-muted">Dioper dari ' + e(nm(o.dari_penjahit)) + " ke " + e(nm(o.ke_penjahit)) + " (" + J.tglIndo(o.tgl_oper) + ")</div>").join("") + "</td></tr>"
            + "<tr><td>Perkiraan selesai</td><td>" + J.tglIndo(J.tambahHari(p.tgl_pesan, p.estimasi)) + "</td></tr><tr><td>Catatan</td><td>" + e(p.catatan || "-") + "</td></tr>"
            + "<tr><td>Subtotal layanan</td><td>" + J.rupiah(p.jumlah * p.harga_satuan) + "</td></tr>" + biaya.map((b) => "<tr><td>+ " + e(b.keterangan) + "</td><td>" + J.rupiah(b.jumlah) + "</td></tr>").join("")
            + '<tr class="fw-bold"><td>Total</td><td>' + J.rupiah(p.total) + "</td></tr><tr><td>Sudah dibayar</td><td>" + J.rupiah(p.dibayar) + ' <span class="badge bg-' + J.warnaBayar(p.statusBayar) + '">' + p.statusBayar + '</span></td></tr><tr class="fw-bold"><td>Sisa bayar</td><td>' + J.rupiah(p.sisa) + "</td></tr></tbody></table></div>"
            + (adaFoto ? '<div class="col-md-4 text-center">' + (p.model ? '<img src="' + e(J.srcGambar(p.model.gambar)) + '" alt="' + e(p.model.judul) + '" class="img-fluid rounded border mb-1"><div class="small text-muted mb-2">Model: ' + e(p.model.judul) + "</div>" : "")
                + (p.gambar_referensi ? '<img src="' + e(J.srcGambar(p.gambar_referensi)) + '" alt="Referensi darimu" class="img-fluid rounded border mb-1"><div class="small text-muted">Referensi darimu</div>' : "") + "</div>" : "") + "</div>"
            + (ukTabel.length || (uk && uk.ukuran_lain) ? '<h6>Ukuran badan</h6><table class="table table-sm ukuran-tabel tanpa-tumpuk mb-3"><tbody>' + ukTabel.map((u) => "<tr><td>" + u[2] + "</td><td>" + String(uk[u[0]]).replace(".", ",") + " cm</td></tr>").join("") + (uk.ukuran_lain ? "<tr><td>Lain-lain</td><td>" + e(uk.ukuran_lain) + "</td></tr>" : "") + "</tbody></table>" : "")
            + (bayar.length ? '<h6>Riwayat pembayaran</h6><table class="table table-sm table-bordered tanpa-tumpuk"><tbody>' + bayar.map((r) => "<tr><td>" + J.tglIndo(r.tgl_bayar) + "</td><td>" + e(r.jenis) + "</td><td>" + J.rupiah(r.jumlah) + "</td></tr>").join("") + "</tbody></table>" : "") + "</div></div>"
            + '<div class="card shadow-sm" style="max-width:720px"><div class="card-body"><h5>Ulasan Pelayanan</h5>'
            + (p.ulasan ? '<div class="text-warning fs-4" aria-label="' + p.ulasan.bintang + ' bintang">' + J.bintang(p.ulasan.bintang) + '</div><p class="mb-2">' + e(p.ulasan.komentar) + "</p>" + (p.ulasan.foto ? '<img src="' + e(J.srcGambar(p.ulasan.foto)) + '" alt="Foto ulasan" class="foto-ulasan">' : "")
                : bolehUlas ? '<form id="fUlas" novalidate><div id="galat"></div><div class="rating mb-2" role="radiogroup" aria-label="Bintang">' + [5, 4, 3, 2, 1].map((i) => '<input type="radio" name="bintang" id="b' + i + '" value="' + i + '"><label for="b' + i + '" title="' + i + ' bintang">★</label>').join("") + "</div>"
                    + '<div class="mb-3"><label class="form-label" for="komentar">Keterangan</label><textarea id="komentar" class="form-control" rows="2" maxlength="255" placeholder="Ceritakan pengalamanmu (opsional)"></textarea></div>'
                    + '<div class="mb-3"><label class="form-label" for="foto">Foto hasil jahitan (opsional)</label><input type="file" id="foto" class="form-control" accept="image/*"><div class="form-text">Kirim foto hasil jahitan. JPG, PNG, atau WEBP. Di HP bisa langsung pakai kamera.</div><div id="fotoPrev" class="mt-2"></div></div><button class="btn btn-primary" type="submit">Kirim Ulasan</button></form>'
                : '<p class="text-muted mb-0">Ulasan bisa diberikan setelah jahitanmu selesai.</p>') + "</div></div>";
        const f = $("#fUlas"); if (!f) { return; }
        let fotoData = "";
        $("#foto").addEventListener("change", () => { const b = $("#foto").files[0]; $("#fotoPrev").innerHTML = ""; fotoData = ""; if (!b) { return; }
            J.bacaGambar(b, 800).then((d) => { fotoData = d; $("#fotoPrev").innerHTML = '<img src="' + d + '" alt="Pratinjau foto" class="foto-ulasan">'; }).catch((er) => { $("#foto").value = ""; kirimPesan($("#galat"), er.message); }); });
        f.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const b = f.querySelector("input[name=bintang]:checked"), k = $("#komentar").value.trim(), g = $("#galat");
            if (!b) { kirimPesan(g, "Pilih jumlah bintang 1 sampai 5."); return; }
            if (k.length > 255) { kirimPesan(g, "Keterangan maksimal 255 karakter."); return; }
            if (J.tabel("ulasan").some((u) => u.id_pesanan === id)) { kirimPesan(g, "Pesanan ini sudah pernah diberi ulasan."); return; }
            J.tambah("ulasan", "id_ulasan", { id_pesanan: id, bintang: Number(b.value), komentar: k, tgl_ulasan: J.hariIni(), foto: fotoData || null });
            J.toast("Terima kasih, ulasanmu sudah tersimpan."); lacakDetail(params);
        });
    }

    /* ---------- router ---------- */
    const rute = [["/", beranda, "Beranda"], ["/katalog", katalog, "Katalog Model"], ["/masuk", masuk, "Masuk"], ["/daftar", daftar, "Daftar"], ["/pesan", pesan, "Pesan Jahitan"], ["/lacak", lacak, "Pesanan Saya"], ["/lacak/:id", lacakDetail, "Detail Pesanan"]];
    const r = J.Router(rute.map((x) => [x[0], x]), (x, prm, q, path) => {
        tandaiMenu(path); akunNav();
        document.title = x[2] + " | " + J.APP.nama; isi.innerHTML = "";
        x[1](prm.length ? prm : null, q); J.tumpukTabel(isi);
        if (!w.__pertama) { w.__pertama = true; } else { isi.focus({ preventScroll: true }); w.scrollTo(0, 0); }
        const m = document.getElementById("menu"); if (m && m.classList.contains("show") && w.bootstrap) { w.bootstrap.Collapse.getOrCreateInstance(m).hide(); }
    }, () => { isi.innerHTML = '<div class="alert alert-secondary">Halaman tidak ditemukan. <a href="#/" class="alert-link">Kembali ke beranda</a>.</div>'; });
    J.siap.then(() => r.jalan()).catch(() => { isi.innerHTML = '<div class="alert alert-danger">Data awal gagal dimuat. Muat ulang halaman.</div>'; });
})(window);
