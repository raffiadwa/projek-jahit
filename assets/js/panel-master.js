/* panel-master.js : data master (pelanggan, layanan, model katalog, penjahit) */
(function (w) {
    "use strict";
    const J = w.Jahit, e = J.esc, UI = w.PanelUI, PV = w.PV;
    const $ = (s, a) => (a || document).querySelector(s);
    const sesi = () => UI.sesi();

    /* ---------- pelanggan ---------- */
    UI.formPelanggan = function (pel, selesai) {
        UI.modal(pel ? "Edit pelanggan" : "Pelanggan baru",
            '<div class="mb-3"><label class="form-label" for="pn">Nama</label><input id="pn" class="form-control" maxlength="100" value="' + e(pel ? pel.nama : "") + '" required></div>'
            + '<div class="mb-3"><label class="form-label" for="pt">Nomor HP / WhatsApp</label><input id="pt" type="tel" inputmode="tel" class="form-control" value="' + e(pel ? pel.telepon : "") + '" required></div>'
            + '<div><label class="form-label" for="pa">Alamat</label><textarea id="pa" class="form-control" rows="2" maxlength="250">' + e(pel ? pel.alamat : "") + "</textarea></div>",
            () => {
                const nama = $("#pn").value.trim(), hp = J.normTelepon($("#pt").value), alamat = $("#pa").value.trim();
                if (!nama) { return "Nama wajib diisi."; } if (hp.length < 9 || hp.length > 15) { return "Nomor HP tidak valid."; }
                const kembar = J.tabel("pelanggan").find((x) => J.normTelepon(x.telepon) === hp && (!pel || x.id_pelanggan !== pel.id_pelanggan));
                if (kembar) { return "Nomor HP ini sudah dipakai " + kembar.nama + "."; }
                let hasil;
                if (pel) { Object.assign(pel, { nama: nama, telepon: hp, alamat: alamat }); J.simpan(); hasil = pel; }
                else { hasil = J.tambah("pelanggan", "id_pelanggan", { nama: nama, telepon: hp, alamat: alamat, password: null, dibuat_oleh: sesi().id_penjahit }); }
                J.toast(pel ? "Pelanggan diperbarui." : "Pelanggan ditambahkan."); if (selesai) { selesai(hasil); } else { UI.render(); }
            });
    };
    PV["/pelanggan"] = function (isi) {
        const id = sesi().id_penjahit, cari = { t: "" };
        const mine = () => J.tabel("pelanggan").filter((p) => p.dibuat_oleh === id || J.tabel("pesanan").some((x) => x.id_penjahit === id && x.id_pelanggan === p.id_pelanggan)).filter((p) => !cari.t || (p.nama + " " + p.telepon).toLowerCase().indexOf(cari.t.toLowerCase()) >= 0);
        isi.innerHTML = UI.judul("Pelanggan", "Pelanggan yang pernah memesan atau Anda tambahkan", '<button class="btn btn-primary" id="baru" type="button"><i class="bi bi-plus-lg" aria-hidden="true"></i> Pelanggan baru</button>')
            + '<div class="mb-3" style="max-width:380px"><label class="visually-hidden" for="cr">Cari pelanggan</label><input id="cr" type="search" class="form-control" placeholder="Cari nama atau nomor HP"></div><div id="hasil"></div>';
        const gambar = () => {
            $("#hasil").innerHTML = '<div class="table-responsive"><table class="table table-bordered bg-white"><thead><tr><th>Nama</th><th>Nomor HP</th><th>Alamat</th><th>Pesanan</th><th>Aksi</th></tr></thead><tbody>'
                + (mine().length ? mine().map((p) => { const n = J.tabel("pesanan").filter((x) => x.id_pelanggan === p.id_pelanggan).length;
                    return "<tr><td class=\"fw-semibold\">" + e(p.nama) + (p.password ? ' <span class="badge bg-info">Akun online</span>' : "") + "</td><td>" + e(p.telepon) + "</td><td>" + e(p.alamat || "-") + "</td><td>" + n + '</td><td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary" data-edit="' + p.id_pelanggan + '" aria-label="Edit ' + e(p.nama) + '"><i class="bi bi-pencil" aria-hidden="true"></i></button> <button class="btn btn-sm btn-outline-danger" data-hapus="' + p.id_pelanggan + '" aria-label="Hapus ' + e(p.nama) + '"><i class="bi bi-trash" aria-hidden="true"></i></button></td></tr>'; }).join("") : '<tr><td colspan="5" class="text-center text-muted">Belum ada pelanggan.</td></tr>') + "</tbody></table></div>";
            J.tumpukTabel($("#hasil"));
            $("#hasil").querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => UI.formPelanggan(J.cari("pelanggan", "id_pelanggan", b.dataset.edit), gambar)));
            $("#hasil").querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => {
                const pid = Number(b.dataset.hapus);
                if (J.tabel("pesanan").some((x) => x.id_pelanggan === pid)) { J.toast("Pelanggan ini punya pesanan, tidak bisa dihapus.", "danger"); return; }
                UI.konfirmasi("Hapus pelanggan ini?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("pelanggan", (x) => x.id_pelanggan === pid); J.simpan(); J.toast("Pelanggan dihapus."); gambar(); } });
            }));
        };
        $("#baru").addEventListener("click", () => UI.formPelanggan(null, gambar)); $("#cr").addEventListener("input", (ev) => { cari.t = ev.target.value.trim(); gambar(); }); gambar();
    };

    /* ---------- layanan ---------- */
    PV["/layanan"] = function (isi) {
        const id = sesi().id_penjahit, mine = J.tabel("layanan").filter((l) => l.id_penjahit === id);
        isi.innerHTML = UI.judul("Layanan Saya", "Layanan, harga, dan estimasi pengerjaan yang Anda tawarkan", '<button class="btn btn-primary" id="baru" type="button"><i class="bi bi-plus-lg" aria-hidden="true"></i> Layanan baru</button>')
            + '<div class="table-responsive"><table class="table table-bordered bg-white"><thead><tr><th>Layanan</th><th>Harga</th><th>Estimasi</th><th>Pesanan</th><th>Aksi</th></tr></thead><tbody>'
            + (mine.length ? mine.map((l) => "<tr><td class=\"fw-semibold\">" + e(l.nama_layanan) + "</td><td>" + J.rupiah(l.harga) + "</td><td>" + l.estimasi_hari + " hari</td><td>" + J.tabel("pesanan").filter((p) => p.id_layanan === l.id_layanan).length + '</td><td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary" data-edit="' + l.id_layanan + '" aria-label="Edit ' + e(l.nama_layanan) + '"><i class="bi bi-pencil" aria-hidden="true"></i></button> <button class="btn btn-sm btn-outline-danger" data-hapus="' + l.id_layanan + '" aria-label="Hapus ' + e(l.nama_layanan) + '"><i class="bi bi-trash" aria-hidden="true"></i></button></td></tr>').join("") : '<tr><td colspan="5" class="text-center text-muted">Belum ada layanan.</td></tr>') + "</tbody></table></div>";
        const formLayanan = (l) => UI.modal(l ? "Edit layanan" : "Layanan baru",
            '<div class="mb-3"><label class="form-label" for="ln">Nama layanan</label><input id="ln" class="form-control" maxlength="100" value="' + e(l ? l.nama_layanan : "") + '" required></div><div class="row g-3"><div class="col-7"><label class="form-label" for="lh">Harga (Rp)</label><input id="lh" type="number" min="1000" step="500" class="form-control" value="' + (l ? l.harga : "") + '" required></div><div class="col-5"><label class="form-label" for="le">Estimasi (hari)</label><input id="le" type="number" min="1" max="90" class="form-control" value="' + (l ? l.estimasi_hari : 7) + '" required></div></div>',
            () => {
                const n = $("#ln").value.trim(), h = Number($("#lh").value), d = Number($("#le").value);
                if (!n) { return "Nama layanan wajib diisi."; } if (!(h >= 1000)) { return "Harga minimal Rp1.000."; } if (!(d >= 1 && d <= 90)) { return "Estimasi 1 sampai 90 hari."; }
                if (l) { Object.assign(l, { nama_layanan: n, harga: h, estimasi_hari: d }); J.simpan(); } else { J.tambah("layanan", "id_layanan", { nama_layanan: n, harga: h, estimasi_hari: d, id_penjahit: id }); }
                J.toast("Layanan disimpan."); UI.render();
            });
        $("#baru").addEventListener("click", () => formLayanan(null));
        isi.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => formLayanan(J.cari("layanan", "id_layanan", b.dataset.edit))));
        isi.querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => {
            const lid = Number(b.dataset.hapus);
            if (J.tabel("pesanan").some((p) => p.id_layanan === lid)) { J.toast("Layanan ini sudah dipakai pesanan, tidak bisa dihapus.", "danger"); return; }
            UI.konfirmasi("Hapus layanan ini beserta model katalognya?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("model_referensi", (m) => m.id_layanan === lid); J.hapusBaris("layanan", (x) => x.id_layanan === lid); J.simpan(); J.toast("Layanan dihapus."); UI.render(); } });
        }));
    };

    /* ---------- model katalog ---------- */
    PV["/model"] = function (isi) {
        const id = sesi().id_penjahit, lay = J.tabel("layanan").filter((l) => l.id_penjahit === id), ids = lay.map((l) => l.id_layanan);
        const mine = J.tabel("model_referensi").filter((m) => ids.indexOf(m.id_layanan) >= 0);
        isi.innerHTML = UI.judul("Model Katalog", "Foto model yang tampil di katalog pelanggan", '<button class="btn btn-primary" id="baru" type="button"' + (lay.length ? "" : " disabled") + '><i class="bi bi-plus-lg" aria-hidden="true"></i> Model baru</button>')
            + (lay.length ? "" : '<div class="alert alert-warning">Tambahkan layanan dulu di menu Layanan Saya.</div>')
            + '<div class="row g-3">' + (mine.length ? mine.map((m) => '<div class="col-6 col-md-4 col-xl-3"><div class="card shadow-sm h-100"><img class="card-img-top foto-model" src="' + e(J.srcGambar(m.gambar)) + '" alt="' + e(m.judul) + '" loading="lazy"><div class="card-body p-3"><div class="fw-semibold">' + e(m.judul) + '</div><div class="small text-muted mb-2">' + e(J.cari("layanan", "id_layanan", m.id_layanan).nama_layanan) + '</div><button class="btn btn-sm btn-outline-secondary" data-edit="' + m.id_model + '">Edit</button> <button class="btn btn-sm btn-outline-danger" data-hapus="' + m.id_model + '">Hapus</button></div></div></div>').join("") : '<div class="col-12"><div class="alert alert-secondary">Belum ada model.</div></div>') + "</div>";
        const formModel = (m) => UI.modal(m ? "Edit model" : "Model baru",
            '<div class="mb-3"><label class="form-label" for="ml">Layanan</label><select id="ml" class="form-select" required>' + lay.map((l) => '<option value="' + l.id_layanan + '"' + (m && m.id_layanan === l.id_layanan ? " selected" : "") + ">" + e(l.nama_layanan) + "</option>").join("") + '</select></div><div class="mb-3"><label class="form-label" for="mj">Judul model</label><input id="mj" class="form-control" maxlength="100" value="' + e(m ? m.judul : "") + '" required></div>'
            + '<div><label class="form-label" for="mg">Foto' + (m ? " (kosongkan bila tidak diganti)" : "") + '</label><input id="mg" type="file" accept="image/*" class="form-control"' + (m ? "" : " required") + '><div class="form-text">JPG, PNG, atau WEBP.</div></div>',
            () => {
                const j = $("#mj").value.trim(), f = $("#mg").files[0]; if (!j) { return "Judul wajib diisi."; } if (!m && !f) { return "Pilih foto model."; }
                return J.bacaGambar(f, 900).then((d) => {
                    if (m) { m.id_layanan = Number($("#ml").value); m.judul = j; if (d) { m.gambar = d; } J.simpan(); } else { J.tambah("model_referensi", "id_model", { id_layanan: Number($("#ml").value), judul: j, gambar: d }); }
                    J.toast("Model disimpan."); UI.render();
                }).catch((er) => er.message);
            });
        const bb = $("#baru"); if (bb) { bb.addEventListener("click", () => formModel(null)); }
        isi.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => formModel(J.cari("model_referensi", "id_model", b.dataset.edit))));
        isi.querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => UI.konfirmasi("Hapus model ini dari katalog?", "Hapus").then((ya) => {
            if (!ya) { return; } const mid = Number(b.dataset.hapus); J.tabel("pesanan").forEach((p) => { if (p.id_model === mid) { p.id_model = null; } });
            J.hapusBaris("model_referensi", (x) => x.id_model === mid); J.simpan(); J.toast("Model dihapus."); UI.render();
        })));
    };

    /* ---------- penjahit (admin) ---------- */
    PV["/penjahit"] = function (isi) {
        const dataP = J.tabel("penjahit");
        isi.innerHTML = UI.judul("Penjahit", "Kelola akun penjahit", '<button class="btn btn-primary" id="baru" type="button"><i class="bi bi-plus-lg" aria-hidden="true"></i> Penjahit baru</button>')
            + '<div class="table-responsive"><table class="table table-bordered bg-white"><thead><tr><th>Nama</th><th>Telepon</th><th>Username</th><th>Pesanan aktif</th><th>Total pesanan</th><th>Aksi</th></tr></thead><tbody>'
            + dataP.map((p) => { const u = J.tabel("users").find((x) => x.id_penjahit === p.id_penjahit), ps = J.tabel("pesanan").filter((x) => x.id_penjahit === p.id_penjahit);
                return "<tr><td class=\"fw-semibold\">" + e(p.nama) + "</td><td>" + e(p.telepon || "-") + "</td><td>" + e(u ? u.username : "-") + "</td><td>" + ps.filter((x) => x.status === "Menunggu" || x.status === "Proses").length + "</td><td>" + ps.length + '</td><td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary" data-edit="' + p.id_penjahit + '" aria-label="Edit ' + e(p.nama) + '"><i class="bi bi-pencil" aria-hidden="true"></i></button> <button class="btn btn-sm btn-outline-danger" data-hapus="' + p.id_penjahit + '" aria-label="Hapus ' + e(p.nama) + '"><i class="bi bi-trash" aria-hidden="true"></i></button></td></tr>'; }).join("") + "</tbody></table></div>";
        const formP = (p) => { const u = p && J.tabel("users").find((x) => x.id_penjahit === p.id_penjahit);
            UI.modal(p ? "Edit penjahit" : "Penjahit baru", '<div class="mb-3"><label class="form-label" for="pjn">Nama</label><input id="pjn" class="form-control" maxlength="100" value="' + e(p ? p.nama : "") + '" required></div><div class="mb-3"><label class="form-label" for="pjt">Nomor HP</label><input id="pjt" type="tel" class="form-control" value="' + e(p ? p.telepon : "") + '"></div>'
                + '<div class="mb-3"><label class="form-label" for="pju">Username login</label><input id="pju" class="form-control" maxlength="50" autocomplete="off" value="' + e(u ? u.username : "") + '" required></div><div><label class="form-label" for="pjp">' + (p ? "Password baru (kosongkan bila tidak diganti)" : "Password") + '</label><input id="pjp" type="password" class="form-control" autocomplete="new-password"' + (p ? "" : " required") + '><div class="form-text">Minimal 6 karakter</div></div>',
                () => {
                    const nama = $("#pjn").value.trim(), un = $("#pju").value.trim().toLowerCase(), pw = $("#pjp").value;
                    if (!nama) { return "Nama wajib diisi."; } if (!/^[a-z0-9_.-]{3,50}$/.test(un)) { return "Username 3 sampai 50 karakter (huruf kecil, angka, titik, strip, garis bawah)."; }
                    if (J.tabel("users").some((x) => x.username.toLowerCase() === un && (!u || x.id_user !== u.id_user))) { return "Username sudah dipakai."; }
                    if ((!p || pw) && pw.length < 6) { return "Password minimal 6 karakter."; }
                    if (p) { p.nama = nama; p.telepon = $("#pjt").value.trim(); if (u) { u.username = un; u.nama_lengkap = nama; if (pw) { u.password = J.sandi(pw); } } J.simpan(); }
                    else { const np = J.tambah("penjahit", "id_penjahit", { nama: nama, telepon: $("#pjt").value.trim() }); J.tambah("users", "id_user", { username: un, password: J.sandi(pw), nama_lengkap: nama, peran: "penjahit", id_penjahit: np.id_penjahit }); }
                    J.toast("Penjahit disimpan."); UI.render();
                }); };
        $("#baru").addEventListener("click", () => formP(null));
        isi.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => formP(J.cari("penjahit", "id_penjahit", b.dataset.edit))));
        isi.querySelectorAll("[data-hapus]").forEach((b) => b.addEventListener("click", () => {
            const pid = Number(b.dataset.hapus);
            if (J.tabel("pesanan").some((x) => x.id_penjahit === pid) || J.tabel("layanan").some((x) => x.id_penjahit === pid)) { J.toast("Penjahit ini masih punya pesanan atau layanan, tidak bisa dihapus.", "danger"); return; }
            UI.konfirmasi("Hapus penjahit beserta akun loginnya?", "Hapus").then((ya) => { if (ya) { J.hapusBaris("users", (x) => x.id_penjahit === pid); J.hapusBaris("penjahit", (x) => x.id_penjahit === pid); J.simpan(); J.toast("Penjahit dihapus."); UI.render(); } });
        }));
    };
})(window);
