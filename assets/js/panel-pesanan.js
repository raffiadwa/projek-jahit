/* panel-pesanan.js : daftar pesanan, form pesanan, nota, oper, dan pengingat WhatsApp */
(function (w) {
    "use strict";
    const J = w.Jahit, e = J.esc, UI = w.PanelUI, PV = w.PV;
    const $ = (s, a) => (a || document).querySelector(s);
    const milik = (id) => { const p = J.cari("pesanan", "id_pesanan", id); return p && p.id_penjahit === UI.sesi().id_penjahit ? p : null; };
    const tidakAda = (isi) => { isi.innerHTML = UI.judul("Pesanan tidak ditemukan") + '<div class="alert alert-warning">Pesanan ini tidak ada atau bukan milik Anda. <a href="#/pesanan" class="alert-link">Kembali ke daftar pesanan</a>.</div>'; };
    const opsiPelanggan = (pilih) => J.tabel("pelanggan").slice().sort((a, b) => a.nama.localeCompare(b.nama)).map((p) => '<option value="' + p.id_pelanggan + '"' + (p.id_pelanggan === pilih ? " selected" : "") + ">" + e(p.nama) + " (" + e(p.telepon) + ")</option>").join("");

    /* ---------- modal biaya tambahan dan pembayaran (dipakai di daftar dan nota) ---------- */
    function modalBiaya(id, setelah) {
        UI.modal("Biaya tambahan pesanan #" + id, '<div class="mb-3"><label class="form-label" for="mk">Keterangan</label><input id="mk" class="form-control" maxlength="150" placeholder="Contoh: payet, furing, ongkos kirim" required></div><div><label class="form-label" for="mj">Biaya (Rp)</label><input id="mj" type="number" min="1" max="50000000" step="500" class="form-control" required></div>', () => {
            const k = $("#mk").value.trim(), j = Number($("#mj").value);
            if (!k || !(j > 0)) { return "Keterangan wajib diisi dan biaya harus lebih dari 0."; }
            if (k.length > 150 || j > 50000000) { return "Keterangan maksimal 150 karakter dan biaya maksimal Rp50.000.000."; }
            J.tambah("biaya_tambahan", "id_biaya", { id_pesanan: id, keterangan: k, jumlah: j }); J.hitungUlang(id); J.simpan(); J.toast("Biaya ditambahkan."); setelah();
        }, "Simpan biaya");
    }
    function modalBayar(id, setelah) {
        const p = J.lengkap(J.cari("pesanan", "id_pesanan", id));
        if (p.sisa <= 0) { J.toast("Pesanan ini sudah lunas.", "warning"); return; }
        UI.modal("Catat pembayaran #" + id, '<table class="table table-sm tanpa-tumpuk"><tbody><tr><td>Pelanggan</td><td>' + e(p.pelanggan) + "</td></tr><tr><td>Total</td><td>" + J.rupiah(p.total) + "</td></tr><tr><td>Sudah dibayar</td><td>" + J.rupiah(p.dibayar) + '</td></tr><tr class="fw-semibold"><td>Sisa tagihan</td><td>' + J.rupiah(p.sisa) + '</td></tr></tbody></table>'
            + '<div><label class="form-label" for="bj">Jumlah bayar (Rp)</label><input id="bj" type="number" min="1" max="' + p.sisa + '" value="' + p.sisa + '" class="form-control" required><div class="form-text">Jenis pembayaran (DP, Cicilan, atau Pelunasan) ditentukan otomatis.</div></div>', () => {
            const j = Number($("#bj").value), now = J.lengkap(J.cari("pesanan", "id_pesanan", id));
            if (!(j > 0)) { return "Jumlah bayar harus lebih dari 0."; }
            if (j > now.sisa) { return "Jumlah bayar melebihi sisa tagihan (" + J.rupiah(now.sisa) + ")."; }
            const jenis = j === now.sisa ? "Pelunasan" : (J.tabel("pembayaran").some((b) => b.id_pesanan === id) ? "Cicilan" : "DP");
            J.tambah("pembayaran", "id_bayar", { id_pesanan: id, tgl_bayar: J.hariIni(), jumlah: j, jenis: jenis }); J.toast("Pembayaran " + jenis + " " + J.rupiah(j) + " dicatat."); setelah();
        }, "Simpan pembayaran", "btn-success");
    }
    const bisaOper = (p) => (p.status === "Menunggu" || p.status === "Proses") && p.id_penjahit != null;

    /* ---------- daftar ---------- */
    function daftar(isi, q) {
        const status = J.STATUS.indexOf(q.status) >= 0 ? q.status : "";
        isi.innerHTML = UI.judul("Data Pesanan", "Pesanan jahitan yang Anda tangani, dari pelanggan online maupun yang Anda input sendiri", '<a href="#/pesanan/tambah" class="btn btn-primary"><i class="bi bi-plus-lg" aria-hidden="true"></i> Pesanan Baru</a>')
            + '<div class="row g-2 mb-3"><div class="col-md-3"><label class="visually-hidden" for="fs">Filter status</label><select id="fs" class="form-select"><option value="">Semua status</option>' + J.STATUS.map((x) => "<option" + (status === x ? " selected" : "") + ">" + x + "</option>").join("") + '</select></div></div><div id="hasil"></div>';
        const gambar = () => {
            const mine = UI.pesananSaya().filter((p) => !status || p.status === status);
            $("#hasil").innerHTML = '<div class="table-responsive"><table class="table table-bordered table-striped bg-white"><thead><tr><th>No.</th><th>Tanggal</th><th>Pelanggan</th><th>Layanan</th><th>Penjahit</th><th>Pembayaran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'
                + (mine.length ? mine.map((p) => '<tr class="' + (p.notif_baca === 0 ? "pesanan-baru" : "") + '"><td class="fw-semibold">#' + p.id_pesanan + (p.notif_baca === 0 ? '<div><span class="badge badge-baru">Baru</span></div>' : "") + '</td><td class="text-nowrap">' + J.tglIndo(p.tgl_pesan) + "</td><td>" + e(p.pelanggan) + "</td>"
                    + "<td>" + e(p.layanan) + ' <span class="text-muted">x' + p.jumlah + "</span>" + (p.gambar_referensi ? ' <a class="badge bg-secondary text-decoration-none" href="' + e(J.srcGambar(p.gambar_referensi)) + '" target="_blank" rel="noopener">Foto referensi</a>' : "") + "</td>"
                    + "<td>" + e(p.penjahit || "-") + (bisaOper(p) ? '<div><a class="btn btn-sm btn-outline-primary py-0 px-2 mt-1" href="#/pesanan/oper/' + p.id_pesanan + '" title="Oper ke penjahit lain" aria-label="Oper pesanan ' + p.id_pesanan + '"><i class="bi bi-arrow-left-right" aria-hidden="true"></i></a></div>' : "") + "</td>"
                    + '<td class="text-nowrap"><span class="fw-semibold">' + J.rupiah(p.total) + "</span> " + UI.badgeBayar(p.statusBayar) + '<div class="small text-muted">Dibayar ' + J.rupiah(p.dibayar) + '</div><div class="small text-muted">Sisa ' + J.rupiah(p.sisa) + "</div></td>"
                    + '<td><div class="dropdown"><button type="button" class="badge bg-' + J.warnaStatus(p.status) + ' border-0 dropdown-toggle" data-bs-toggle="dropdown" data-bs-popper-config=\'{"strategy":"fixed"}\' aria-expanded="false" title="Klik untuk mengubah status">' + e(p.status) + '</button><ul class="dropdown-menu shadow-sm"><li><h6 class="dropdown-header">Ubah status pesanan #' + p.id_pesanan + "</h6></li>"
                    + J.STATUS.map((x) => '<li><button type="button" class="dropdown-item' + (x === p.status ? " active" : "") + '" data-status="' + p.id_pesanan + '" data-ke="' + x + '">' + x + "</button></li>").join("") + "</ul></div></td>"
                    + '<td class="text-nowrap"><a class="btn btn-sm btn-info" href="#/pesanan/nota/' + p.id_pesanan + '"><i class="bi bi-receipt" aria-hidden="true"></i> Nota</a> ' + (p.sisa > 0 ? '<button class="btn btn-sm btn-success" type="button" data-bayar="' + p.id_pesanan + '">Bayar</button> ' : "")
                    + '<div class="btn-group"><button type="button" class="btn btn-sm btn-outline-secondary" data-bs-toggle="dropdown" data-bs-popper-config=\'{"strategy":"fixed"}\' aria-expanded="false" aria-label="Aksi lainnya untuk pesanan ' + p.id_pesanan + '"><i class="bi bi-three-dots" aria-hidden="true"></i></button><ul class="dropdown-menu dropdown-menu-end shadow-sm">'
                    + '<li><a class="dropdown-item" href="#/pesanan/edit/' + p.id_pesanan + '"><i class="bi bi-pencil-square me-2" aria-hidden="true"></i>Edit</a></li><li><button type="button" class="dropdown-item" data-biaya="' + p.id_pesanan + '"><i class="bi bi-plus-circle me-2" aria-hidden="true"></i>Biaya+</button></li>'
                    + (bisaOper(p) ? '<li><a class="dropdown-item" href="#/pesanan/oper/' + p.id_pesanan + '"><i class="bi bi-arrow-left-right me-2" aria-hidden="true"></i>Oper penjahit</a></li>' : "")
                    + (p.status !== "Diambil" ? '<li><a class="dropdown-item" href="#/pengingat/' + p.id_pesanan + '"><i class="bi bi-whatsapp me-2 text-success" aria-hidden="true"></i>Kirim WA</a></li>' : "")
                    + '<li><hr class="dropdown-divider"></li><li><button type="button" class="dropdown-item text-danger" data-hapus="' + p.id_pesanan + '"><i class="bi bi-trash me-2" aria-hidden="true"></i>Hapus</button></li></ul></div></td></tr>').join("")
                    : '<tr><td colspan="8" class="text-center text-muted py-4">Belum ada pesanan.</td></tr>') + "</tbody></table></div>";
            const h = $("#hasil"); J.tumpukTabel(h);
            h.querySelectorAll("[data-status]").forEach((b) => b.addEventListener("click", () => {
                const r = J.ubahStatus(Number(b.dataset.status), b.dataset.ke, UI.sesi().nama);
                if (r.galat) { J.toast(r.galat, "danger"); } else { J.toast(r.pesan, r.pesan.indexOf("Perhatian") > 0 ? "warning" : "success"); }
                gambar(); UI.segarkanNotif();
            }));
            h.querySelectorAll("[data-bayar]").forEach((b) => b.addEventListener("click", () => modalBayar(Number(b.dataset.bayar), gambar)));
            h.querySelectorAll("[data-biaya]").forEach((b) => b.addEventListener("click", () => modalBiaya(Number(b.dataset.biaya), gambar)));
            h.querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => UI.konfirmasi("Hapus pesanan #" + b.dataset.hapus + "? Pembayaran, biaya, dan riwayatnya ikut terhapus.", "Hapus").then((ya) => { if (ya) { J.hapusPesanan(Number(b.dataset.hapus)); J.toast("Pesanan dihapus."); gambar(); UI.segarkanNotif(); } })));
        };
        $("#fs").addEventListener("change", (ev) => { J.tuju("#/pesanan" + (ev.target.value ? "?status=" + encodeURIComponent(ev.target.value) : "")); });
        gambar();
    }

    /* ---------- form tambah / edit ---------- */
    function form(isi, id) {
        const edit = !!id, p = edit ? milik(id) : null;
        if (edit && !p) { tidakAda(isi); return; }
        const uk = (edit && J.tabel("ukuran_pesanan").find((u) => u.id_pesanan === id)) || {};
        const sel = { model: p ? p.id_model || 0 : 0, ref: p ? p.gambar_referensi || "" : "", hapusRef: false };
        const idl0 = p ? p.id_layanan : 0;
        isi.innerHTML = UI.judul(edit ? "Edit Pesanan #" + id : "Pesanan Baru", "", '<a href="#/pesanan' + (edit ? "/nota/" + id : "") + '" class="btn btn-outline-secondary">Batal</a>')
            + '<form id="f" novalidate><div class="row g-4"><div class="col-lg-8"><div class="kotak-seksi"><div class="judul"><i class="bi bi-person" aria-hidden="true"></i> Pelanggan dan layanan</div><div class="row g-3">'
            + '<div class="col-md-8"><label class="form-label" for="pel">Pelanggan</label><div class="input-group"><select id="pel" class="form-select" required><option value="">-- Pilih pelanggan --</option>' + opsiPelanggan(p ? p.id_pelanggan : 0) + '</select><button class="btn btn-outline-primary" type="button" id="pelBaru">Baru</button></div></div>'
            + '<div class="col-md-4"><label class="form-label" for="jml">Jumlah</label><input id="jml" type="number" min="1" max="50" class="form-control" value="' + (p ? p.jumlah : 1) + '" required></div>'
            + '<div class="col-md-8"><label class="form-label" for="ly">Layanan</label><select id="ly" class="form-select" required><option value="">-- Pilih layanan --</option>' + J.tabel("layanan").map((l) => '<option value="' + l.id_layanan + '"' + (l.id_layanan === idl0 ? " selected" : "") + ">" + e(l.nama_layanan) + " (" + J.rupiah(l.harga) + ")</option>").join("") + "</select></div>"
            + '<div class="col-md-4"><label class="form-label" for="st">Status awal</label><select id="st" class="form-select"' + (edit ? " disabled" : "") + ">" + J.STATUS.map((s) => "<option" + (p && p.status === s ? " selected" : "") + ">" + s + "</option>").join("") + "</select></div>"
            + '<div class="col-12"><label class="form-label" for="cat">Catatan</label><input id="cat" class="form-control" maxlength="255" value="' + e(p ? p.catatan : "") + '"></div></div></div>'
            + '<div class="kotak-seksi"><div class="judul"><i class="bi bi-images" aria-hidden="true"></i> Model</div><div id="modelWadah" class="small text-muted">Pilih layanan dulu.</div><hr><label class="form-label" for="ref">Foto referensi dari pelanggan</label><input id="ref" type="file" class="form-control" accept="image/*"><div id="refPrev" class="mt-2"></div></div>'
            + '<div class="kotak-seksi"><div class="judul"><i class="bi bi-rulers" aria-hidden="true"></i> Ukuran badan (cm, opsional)</div><div class="row g-3">'
            + J.UKURAN.map((u) => '<div class="col-6 col-md-3"><label class="form-label" for="u_' + u[0] + '">' + u[2] + '</label><input id="u_' + u[0] + '" class="form-control" type="number" step="0.1" min="0" max="300" inputmode="decimal" value="' + (uk[u[0]] != null ? uk[u[0]] : "") + '"></div>').join("")
            + '<div class="col-12"><label class="form-label" for="u_lain">Ukuran lain</label><input id="u_lain" class="form-control" maxlength="255" value="' + e(uk.ukuran_lain || "") + '"></div></div></div></div>'
            + '<div class="col-lg-4"><div class="kotak-seksi"><div class="judul"><i class="bi bi-receipt" aria-hidden="true"></i> Ringkasan</div><div class="ringkasan-bayar mb-3"><div class="d-flex justify-content-between"><span>Harga satuan</span><span id="rH">-</span></div><div class="d-flex justify-content-between fw-semibold"><span>Total layanan</span><span id="rT">Rp0</span></div></div>'
            + (edit ? '<div class="small text-muted mb-3">Biaya tambahan dan pembayaran diatur di halaman nota.</div>' : '<div class="mb-3"><label class="form-label" for="dp">Uang muka / DP (opsional)</label><input id="dp" type="number" min="0" step="1000" class="form-control" value="0"></div>')
            + '<div id="pesan"></div><button type="submit" class="btn btn-primary w-100">' + (edit ? "Simpan perubahan" : "Simpan pesanan") + "</button></div></div></div></form>";
        const hitung = () => { const l = J.cari("layanan", "id_layanan", $("#ly").value || 0), n = Math.max(1, Number($("#jml").value) || 1); const harga = l ? (edit && p && p.id_layanan === l.id_layanan ? p.harga_satuan : l.harga) : 0; $("#rH").textContent = l ? J.rupiah(harga) : "-"; $("#rT").textContent = J.rupiah(harga * n); };
        const model = () => {
            const idl = Number($("#ly").value || 0), wd = $("#modelWadah"), dm = J.tabel("model_referensi").filter((m) => m.id_layanan === idl);
            if (!idl) { wd.textContent = "Pilih layanan dulu."; return; }
            if (!dm.length) { wd.textContent = "Belum ada model katalog untuk layanan ini."; return; }
            wd.innerHTML = '<div class="row g-2">' + dm.map((m) => '<div class="col-6 col-md-3"><label class="card pilih-model h-100"><input type="radio" name="model" value="' + m.id_model + '" class="visually-hidden"' + (m.id_model === sel.model ? " checked" : "") + '><img src="' + e(J.srcGambar(m.gambar)) + '" class="card-img-top foto-model" alt="" loading="lazy"><div class="card-body p-2 small fw-semibold">' + e(m.judul) + "</div></label></div>").join("") + '</div><button type="button" class="btn btn-sm btn-outline-secondary mt-2" id="tanpa">Tanpa model katalog</button>';
            wd.querySelectorAll("input").forEach((r) => r.addEventListener("change", () => { sel.model = Number(r.value); }));
            $("#tanpa").addEventListener("click", () => { sel.model = 0; wd.querySelectorAll("input").forEach((r) => { r.checked = false; }); });
        };
        const prev = () => { $("#refPrev").innerHTML = sel.ref && !sel.hapusRef ? '<img src="' + e(J.srcGambar(sel.ref)) + '" class="foto-ulasan" alt="Foto referensi"> <button type="button" class="btn btn-sm btn-outline-danger ms-2" id="hapusRef">Hapus foto</button>' : ""; const b = $("#hapusRef"); if (b) { b.addEventListener("click", () => { sel.ref = ""; $("#ref").value = ""; prev(); }); } };
        $("#ly").addEventListener("change", () => { const m = J.cari("model_referensi", "id_model", sel.model); if (!m || m.id_layanan !== Number($("#ly").value)) { sel.model = 0; } model(); hitung(); });
        $("#jml").addEventListener("input", hitung);
        $("#ref").addEventListener("change", () => { const f = $("#ref").files[0]; if (!f) { return; } J.bacaGambar(f, 800).then((d) => { sel.ref = d; prev(); }).catch((er) => { $("#ref").value = ""; UI.galat($("#pesan"), er.message); }); });
        $("#pelBaru").addEventListener("click", () => w.PanelUI.formPelanggan(null, (pel) => { $("#pel").innerHTML = '<option value="">-- Pilih pelanggan --</option>' + opsiPelanggan(pel.id_pelanggan); }));
        $("#f").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const idp = Number($("#pel").value), idl = Number($("#ly").value), n = Number($("#jml").value), l = J.cari("layanan", "id_layanan", idl), g = $("#pesan");
            if (!idp) { UI.galat(g, "Pilih pelanggan."); return; } if (!l) { UI.galat(g, "Pilih layanan."); return; } if (!(n >= 1 && n <= 50)) { UI.galat(g, "Jumlah harus 1 sampai 50."); return; }
            const dp = edit ? 0 : Math.max(0, Number($("#dp").value) || 0);
            if (!edit && dp > n * l.harga) { UI.galat(g, "DP tidak boleh lebih besar dari total layanan."); return; }
            const ukuran = { id_pesanan: 0, ukuran_lain: $("#u_lain").value.trim() || null }; let adaUkuran = !!ukuran.ukuran_lain;
            J.UKURAN.forEach((u) => { const v = $("#u_" + u[0]).value; ukuran[u[0]] = v === "" ? null : Number(v); if (v !== "") { adaUkuran = true; } });
            if (edit) { const hargaB = p.id_layanan === idl ? p.harga_satuan : l.harga, totalB = n * hargaB + J.biayaTotal(id), sudah = J.dibayar(id);
                if (totalB < sudah) { UI.galat(g, "Total pesanan (" + J.rupiah(totalB) + ") lebih kecil dari yang sudah dibayar (" + J.rupiah(sudah) + "). Hapus dulu pembayarannya."); return; } }
            let idPesanan;
            if (edit) {
                if (p.id_layanan !== idl) { p.harga_satuan = l.harga; }
                Object.assign(p, { id_pelanggan: idp, id_layanan: idl, jumlah: n, catatan: $("#cat").value.trim(), id_model: sel.model || null, gambar_referensi: sel.ref || null });
                J.hitungUlang(id); idPesanan = id;
            } else {
                idPesanan = J.buatPesanan({ id_pelanggan: idp, id_layanan: idl, id_penjahit: UI.sesi().id_penjahit, id_model: sel.model || null, gambar_referensi: sel.ref || null, jumlah: n, catatan: $("#cat").value.trim(), status: $("#st").value, dp: dp }, UI.sesi().nama).id_pesanan;
            }
            J.hapusBaris("ukuran_pesanan", (u) => u.id_pesanan === idPesanan);
            if (adaUkuran) { ukuran.id_pesanan = idPesanan; J.tabel("ukuran_pesanan").push(ukuran); }
            J.simpan(); J.toast(edit ? "Pesanan diperbarui." : "Pesanan #" + idPesanan + " disimpan."); J.tuju("#/pesanan/nota/" + idPesanan);
        });
        model(); hitung(); prev();
    }

    /* ---------- nota ---------- */
    function nota(isi, id) {
        const p0 = milik(id); if (!p0) { tidakAda(isi); return; }
        if (p0.notif_baca === 0) { p0.notif_baca = 1; J.simpan(); UI.segarkanNotif(); }
        const p = J.lengkap(p0), uk = J.tabel("ukuran_pesanan").find((u) => u.id_pesanan === id);
        const biaya = J.tabel("biaya_tambahan").filter((b) => b.id_pesanan === id), bayar = J.tabel("pembayaran").filter((b) => b.id_pesanan === id).sort((a, b) => a.id_bayar - b.id_bayar);
        const riw = J.tabel("riwayat_status").filter((r) => r.id_pesanan === id).sort((a, b) => a.id_riwayat - b.id_riwayat);
        const opr = J.tabel("oper_pesanan").filter((o) => o.id_pesanan === id);
        const nm = (x) => { const q = J.cari("penjahit", "id_penjahit", x); return q ? q.nama : "?"; };
        isi.innerHTML = UI.judul("Nota Pesanan #" + id, UI.badgeStatus(p.status) + " " + UI.badgeBayar(p.statusBayar),
            '<button class="btn btn-outline-secondary" id="cetak" type="button"><i class="bi bi-printer" aria-hidden="true"></i> Cetak</button><a class="btn btn-wa" href="#/pengingat/' + id + '"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp</a><a class="btn btn-outline-primary" href="#/pesanan/edit/' + id + '">Edit</a><a class="btn btn-outline-secondary" href="#/pesanan">Kembali</a>')
            + '<div class="row g-4"><div class="col-lg-7"><div class="kotak-seksi"><div class="judul">Rincian</div><dl class="row mb-0"><dt class="col-4">Pelanggan</dt><dd class="col-8">' + e(p.pelanggan) + "<br><span class=\"text-muted small\">" + e(p.telepon) + (p.alamat ? " | " + e(p.alamat) : "") + '</span></dd><dt class="col-4">Layanan</dt><dd class="col-8">' + e(p.layanan) + " x" + p.jumlah + " @ " + J.rupiah(p.harga_satuan)
            + '</dd><dt class="col-4">Tanggal</dt><dd class="col-8">' + J.tglIndo(p.tgl_pesan) + (p.tgl_selesai ? " | selesai " + J.tglIndo(p.tgl_selesai) : "") + '</dd><dt class="col-4">Catatan</dt><dd class="col-8">' + e(p.catatan || "-") + "</dd></dl>"
            + ((p.model || p.gambar_referensi) ? '<div class="d-flex gap-3 flex-wrap mt-3">' + (p.model ? '<figure class="m-0"><img class="img-fluid rounded border" style="max-height:160px" src="' + e(J.srcGambar(p.model.gambar)) + '" alt="' + e(p.model.judul) + '"><figcaption class="small text-muted">' + e(p.model.judul) + "</figcaption></figure>" : "")
                + (p.gambar_referensi ? '<figure class="m-0"><img class="img-fluid rounded border" style="max-height:160px" src="' + e(J.srcGambar(p.gambar_referensi)) + '" alt="Referensi pelanggan"><figcaption class="small text-muted">Referensi pelanggan</figcaption></figure>' : "") + "</div>" : "") + "</div>"
            + (uk ? '<div class="kotak-seksi"><div class="judul">Ukuran badan</div><table class="table table-sm tanpa-tumpuk ukuran-tabel mb-0"><tbody>' + J.UKURAN.filter((u) => uk[u[0]] != null).map((u) => "<tr><td>" + u[2] + "</td><td>" + String(uk[u[0]]).replace(".", ",") + " cm</td></tr>").join("") + (uk.ukuran_lain ? "<tr><td>Lain-lain</td><td>" + e(uk.ukuran_lain) + "</td></tr>" : "") + "</tbody></table></div>" : "")
            + '<div class="kotak-seksi d-print-none"><div class="judul">Riwayat status</div><ul class="list-unstyled mb-0 small">' + riw.map((r) => "<li>" + J.tglIndo(r.waktu.slice(0, 10)) + " " + r.waktu.slice(11, 16) + ": " + (r.status_lama ? e(r.status_lama) + " menjadi " : "") + "<strong>" + e(r.status_baru) + "</strong> oleh " + e(r.diubah_oleh) + "</li>").join("")
            + opr.map((o) => "<li>" + J.tglIndo(o.tgl_oper) + ": dioper dari " + e(nm(o.dari_penjahit)) + " ke " + e(nm(o.ke_penjahit)) + (o.alasan ? " (" + e(o.alasan) + ")" : "") + "</li>").join("") + "</ul></div>"
            + (p.ulasan ? '<div class="kotak-seksi"><div class="judul">Ulasan pelanggan</div><div class="text-warning">' + J.bintang(p.ulasan.bintang) + "</div><p class=\"mb-0\">" + e(p.ulasan.komentar) + "</p></div>" : "") + "</div>"
            + '<div class="col-lg-5"><div class="kotak-seksi"><div class="judul">Tagihan</div><table class="table table-sm tanpa-tumpuk mb-3"><tbody><tr><td>' + e(p.layanan) + " x" + p.jumlah + '</td><td class="text-end">' + J.rupiah(p.jumlah * p.harga_satuan) + "</td></tr>"
            + biaya.map((b) => "<tr><td>" + e(b.keterangan) + '<button class="btn btn-sm btn-link text-danger d-print-none py-0" data-hbiaya="' + b.id_biaya + '" aria-label="Hapus biaya">hapus</button></td><td class="text-end">' + J.rupiah(b.jumlah) + "</td></tr>").join("")
            + '<tr class="fw-semibold"><td>Total</td><td class="text-end">' + J.rupiah(p.total) + "</td></tr>"
            + bayar.map((b) => "<tr><td>" + J.tglIndo(b.tgl_bayar) + " " + e(b.jenis) + '<button class="btn btn-sm btn-link text-danger d-print-none py-0" data-hbayar="' + b.id_bayar + '" aria-label="Hapus pembayaran">hapus</button></td><td class="text-end">- ' + J.rupiah(b.jumlah) + "</td></tr>").join("")
            + '<tr class="fw-semibold"><td>Sisa pembayaran</td><td class="text-end">' + J.rupiah(p.sisa) + "</td></tr></tbody></table>"
            + '<div class="d-flex gap-2 d-print-none"><button class="btn btn-sm btn-outline-primary" id="tBiaya" type="button">Tambah biaya</button><button class="btn btn-sm btn-primary" id="tBayar" type="button" ' + (p.sisa <= 0 ? "disabled" : "") + '>Catat pembayaran</button>' + (bisaOper(p0) ? '<a class="btn btn-sm btn-outline-secondary ms-auto" href="#/pesanan/oper/' + id + '">Oper</a>' : "") + '</div></div></div></div>';
        $("#cetak").addEventListener("click", () => w.print());
        $("#tBiaya").addEventListener("click", () => modalBiaya(id, () => UI.render()));
        $("#tBayar").addEventListener("click", () => modalBayar(id, () => UI.render()));
        isi.querySelectorAll("[data-hbiaya]").forEach((b) => b.addEventListener("click", () => UI.konfirmasi("Hapus biaya tambahan ini?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("biaya_tambahan", (x) => x.id_biaya === Number(b.dataset.hbiaya)); J.hitungUlang(id); J.simpan(); UI.render(); } })));
        isi.querySelectorAll("[data-hbayar]").forEach((b) => b.addEventListener("click", () => UI.konfirmasi("Hapus catatan pembayaran ini?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("pembayaran", (x) => x.id_bayar === Number(b.dataset.hbayar)); J.simpan(); UI.render(); } })));
    }

    /* ---------- oper ---------- */
    function oper(isi, id) {
        const p0 = milik(id); if (!p0) { tidakAda(isi); return; }
        if (!bisaOper(p0)) { isi.innerHTML = UI.judul("Oper Pesanan #" + id) + '<div class="alert alert-warning">Pesanan ini tidak bisa dioper (harus berstatus Menunggu atau Proses dan sudah punya penjahit). <a class="alert-link" href="#/pesanan">Kembali</a></div>'; return; }
        const lain = J.tabel("penjahit").filter((x) => x.id_penjahit !== p0.id_penjahit);
        isi.innerHTML = UI.judul("Oper Pesanan #" + id, "Pindahkan pesanan ini ke penjahit lain") + '<div class="kotak-seksi" style="max-width:520px"><div id="pesan"></div><form id="f" novalidate><div class="mb-3"><label class="form-label" for="tj">Penjahit tujuan</label><select id="tj" class="form-select" required><option value="">-- Pilih penjahit --</option>'
            + lain.map((x) => '<option value="' + x.id_penjahit + '">' + e(x.nama) + "</option>").join("") + '</select></div><div class="mb-3"><label class="form-label" for="al">Alasan</label><input id="al" class="form-control" maxlength="255" placeholder="Contoh: pesanan sedang banyak"></div><button class="btn btn-primary" type="submit">Oper pesanan</button> <a class="btn btn-outline-secondary" href="#/pesanan/nota/' + id + '">Batal</a></form></div>';
        $("#f").addEventListener("submit", (ev) => { ev.preventDefault(); const t = Number($("#tj").value); if (!J.cari("penjahit", "id_penjahit", t)) { UI.galat($("#pesan"), "Pilih penjahit tujuan."); return; } if ($("#al").value.trim().length > 150) { UI.galat($("#pesan"), "Alasan maksimal 150 karakter."); return; }
            J.oper(id, t, $("#al").value.trim(), p0.id_penjahit); J.toast("Pesanan #" + id + " dioper ke " + J.cari("penjahit", "id_penjahit", t).nama + "."); J.tuju("#/pesanan"); });
    }

    PV["/pesanan"] = function (isi, params, q) {
        const a = params[0], id = Number(params[1] || 0);
        if (!a) { daftar(isi, q); } else if (a === "tambah") { form(isi, 0); } else if (a === "edit") { form(isi, id); } else if (a === "nota") { nota(isi, id); } else if (a === "oper") { oper(isi, id); } else { isi.innerHTML = '<div class="alert alert-secondary">Halaman tidak ditemukan.</div>'; }
    };

    /* ---------- pengingat WhatsApp ---------- */
    PV["/pengingat"] = function (isi, params, q) {
        const id = Number(params[0] || 0);
        if (id) { return tulis(isi, id); }
        const tab = ["ambil", "menunggu", "proses", "semua"].indexOf(q.f) >= 0 ? q.f : "ambil", peta = { ambil: "Selesai", menunggu: "Menunggu", proses: "Proses" };
        const aktif = UI.pesananSaya().filter((p) => p.status !== "Diambil"), hitung = { Menunggu: 0, Proses: 0, Selesai: 0 };
        aktif.forEach((p) => { hitung[p.status] += 1; });
        const daftar = aktif.filter((p) => tab === "semua" || p.status === peta[tab]).sort((a, b) => (b.status === "Selesai") - (a.status === "Selesai") || (b.hari || 0) - (a.hari || 0) || b.id_pesanan - a.id_pesanan);
        const perlu = daftar.filter((p) => p.status === "Selesai" && p.hari >= J.APP.hariPengingat).length;
        const tabLink = (k, label, n) => '<li class="nav-item"><a class="nav-link ' + (tab === k ? "active" : "") + '" href="#/pengingat?f=' + k + '"' + (tab === k ? ' aria-current="page"' : "") + ">" + label + (n == null ? "" : ' <span class="badge bg-light text-dark">' + n + "</span>") + "</a></li>";
        isi.innerHTML = UI.judul("Pengingat WhatsApp", "Kirim kabar ke pelanggan lewat WhatsApp. Pesannya sudah tertulis otomatis (“Halo kak ...”), tinggal dicek lalu tekan kirim di WhatsApp.")
            + (tab === "ambil" && perlu > 0 ? '<div class="alert alert-secondary d-flex align-items-center gap-2"><i class="bi bi-bell-fill text-danger" aria-hidden="true"></i><span><strong>' + perlu + " pesanan</strong> sudah selesai lebih dari " + J.APP.hariPengingat + " hari tapi belum diambil. Sebaiknya diingatkan.</span></div>" : "")
            + '<ul class="nav nav-pills mb-3 gap-1">' + tabLink("ambil", "Belum diambil", hitung.Selesai) + tabLink("menunggu", "Menunggu konfirmasi", hitung.Menunggu) + tabLink("proses", "Sedang dikerjakan", hitung.Proses) + tabLink("semua", "Semua") + "</ul>"
            + '<div class="table-responsive"><table class="table table-bordered table-striped bg-white"><thead><tr><th>No.</th><th>Pelanggan</th><th>Layanan</th><th>Status</th><th>Sisa Bayar</th><th>Terakhir Diingatkan</th><th>Aksi</th></tr></thead><tbody>'
            + (daftar.length ? daftar.map((p) => { const log = J.tabel("pengingat_wa").filter((x) => x.id_pesanan === p.id_pesanan).sort((a, b) => b.id_pengingat - a.id_pengingat), no = J.nomorWa(p.telepon), ingat = p.status === "Selesai" && p.hari >= J.APP.hariPengingat;
                return "<tr><td>#" + p.id_pesanan + "</td><td>" + e(p.pelanggan) + '<div class="small text-muted">' + (no ? "+" + e(no) : "Nomor HP belum valid") + "</div></td><td>" + e(p.layanan) + "</td><td>" + UI.badgeStatus(p.status)
                    + (p.status === "Selesai" ? '<div class="small ' + (ingat ? "text-danger fw-semibold" : "text-muted") + '">' + (p.hari === 0 ? "selesai hari ini" : p.hari + " hari belum diambil") + (ingat ? " (perlu diingatkan)" : "") + "</div>" : "") + "</td><td>" + (p.sisa > 0 ? J.rupiah(p.sisa) : '<span class="text-success">Lunas</span>') + "</td><td>"
                    + (log.length ? J.tglIndo(log[0].tgl_kirim.slice(0, 10)) + " " + log[0].tgl_kirim.slice(11, 16) + '<div class="small text-muted">' + log.length + "x diingatkan</div>" : '<span class="text-muted">Belum pernah</span>') + "</td><td>"
                    + (no ? '<a class="btn btn-sm btn-wa" href="#/pengingat/' + p.id_pesanan + '"><i class="bi bi-whatsapp" aria-hidden="true"></i> Kirim WA</a>' : '<a class="btn btn-sm btn-outline-secondary" href="#/pelanggan">Cek nomor HP</a>') + "</td></tr>"; }).join("")
                : '<tr><td colspan="7" class="text-center text-muted py-4">Tidak ada pesanan di daftar ini.</td></tr>') + "</tbody></table></div>";
    };
    function tulis(isi, id) {
        const p0 = milik(id); if (!p0) { tidakAda(isi); return; }
        const p = J.lengkap(p0), wa = J.nomorWa(p.telepon), s = UI.sesi();
        let jenis = J.jenisDefault(p.status, p.hari);
        const log = J.tabel("pengingat_wa").filter((x) => x.id_pesanan === id).sort((a, b) => b.id_pengingat - a.id_pengingat);
        isi.innerHTML = UI.judul("Pesan WhatsApp #" + id, e(p.pelanggan) + " | " + e(p.telepon), '<a class="btn btn-outline-secondary" href="#/pengingat">Kembali</a>')
            + (wa ? "" : '<div class="alert alert-warning">Nomor HP pelanggan tidak valid untuk WhatsApp. Perbarui nomor di menu Pelanggan.</div>')
            + '<div class="kotak-seksi" style="max-width:720px"><div class="mb-3"><label class="form-label" for="jn">Jenis pesan</label><select id="jn" class="form-select">' + Object.keys(J.JENIS_WA).map((k) => '<option value="' + k + '"' + (k === jenis ? " selected" : "") + ">" + J.JENIS_WA[k] + "</option>").join("") + "</select></div>"
            + '<div class="mb-3"><label class="form-label" for="ps">Isi pesan</label><textarea id="ps" class="form-control pesan-wa" rows="10"></textarea></div><div class="d-flex flex-wrap gap-2"><button class="btn btn-wa" id="kirim" type="button"' + (wa ? "" : " disabled") + '><i class="bi bi-whatsapp" aria-hidden="true"></i> Buka WhatsApp</button><button class="btn btn-outline-secondary" id="salin" type="button">Salin pesan</button></div></div>'
            + (log.length ? '<h5 class="mt-4">Riwayat pengiriman</h5><ul class="small">' + log.map((x) => "<li>" + J.tglIndo(x.tgl_kirim.slice(0, 10)) + " " + x.tgl_kirim.slice(11, 16) + ": " + e(J.JENIS_WA[x.jenis] || x.jenis) + " oleh " + e(x.dikirim_oleh) + "</li>").join("") + "</ul>" : "");
        const isiPesan = () => { $("#ps").value = J.susunPesanWa($("#jn").value, p, s.nama); };
        $("#jn").addEventListener("change", isiPesan); isiPesan();
        $("#kirim").addEventListener("click", () => {
            J.tambah("pengingat_wa", "id_pengingat", { id_pesanan: id, jenis: $("#jn").value, dikirim_oleh: s.nama, tgl_kirim: J.sekarang() });
            w.open("https://wa.me/" + wa + "?text=" + encodeURIComponent($("#ps").value), "_blank", "noopener"); J.toast("WhatsApp dibuka. Tekan kirim di aplikasi WhatsApp."); UI.render();
        });
        $("#salin").addEventListener("click", () => { const t = $("#ps").value; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => J.toast("Pesan disalin."), () => { $("#ps").select(); J.toast("Pilih lalu salin pesan secara manual.", "warning"); }); });
    }
})(window);
