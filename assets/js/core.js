/* core.js : data (JSON + localStorage), logika bisnis, dan fungsi bantu untuk situs pelanggan dan panel.
   Aplikasi ini frontend murni: tidak ada server. Data awal dari data/seed.json, perubahan disimpan di browser. */
(function (w) {
    "use strict";
    const KUNCI = "jahit.data.v1";
    const APP = { nama: "Rumah Jahit Aini", hariPengingat: 3, root: w.APP_ROOT || "" };

    /* ---------- fungsi bantu umum ---------- */
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const rupiah = (n) => "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID");
    const singkatRp = (n) => {
        n = Number(n) || 0;
        const f = (x, s) => (Math.round(x * 10) / 10).toString().replace(".", ",") + " " + s;
        if (n >= 1e9) { return f(n / 1e9, "M"); }
        if (n >= 1e6) { return f(n / 1e6, "jt"); }
        if (n >= 1e3) { return f(n / 1e3, "rb"); }
        return String(Math.round(n));
    };
    const bintang = (n) => { n = Math.max(0, Math.min(5, Math.round(n))); return "★".repeat(n) + "☆".repeat(5 - n); };
    const pad = (n) => String(n).padStart(2, "0");
    const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    const hariIni = () => iso(new Date());
    const tambahHari = (t, n) => { const d = new Date(t + "T00:00:00"); d.setDate(d.getDate() + n); return iso(d); };
    const selisihHari = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
    const tglIndo = (t) => (t ? t.slice(8, 10) + "-" + t.slice(5, 7) + "-" + t.slice(0, 4) : "-");
    const sekarang = () => { const d = new Date(); return hariIni() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); };
    const angkaSaja = (t) => String(t == null ? "" : t).replace(/\D/g, "");
    const normTelepon = (t) => { let n = angkaSaja(t); if (n.indexOf("62") === 0) { n = "0" + n.slice(2); } return n; };
    const nomorWa = (t) => {
        let n = normTelepon(t);
        if (!n) { return null; }
        if (n.indexOf("8") === 0) { n = "0" + n; }
        if (n.indexOf("0") !== 0) { return null; }
        n = "62" + n.slice(1);
        return n.length >= 10 && n.length <= 15 ? n : null;
    };
    const huruf = (t) => String(t || "?").trim().charAt(0).toUpperCase();

    /* SHA-256 (untuk menyimpan password demo; bukan pengamanan sungguhan karena tidak ada server) */
    function sha256(teks) {
        const ascii = unescape(encodeURIComponent(String(teks)));
        const rr = (v, a) => (v >>> a) | (v << (32 - a));
        const maks = Math.pow(2, 32); let hasil = "";
        const kata = []; const bitPanjang = ascii.length * 8;
        let hash = (sha256.h = sha256.h || []); const k = (sha256.k = sha256.k || []);
        let cacah = k.length; const komposit = {};
        for (let c = 2; cacah < 64; c++) {
            if (!komposit[c]) {
                for (let i = 0; i < 313; i += c) { komposit[i] = c; }
                hash[cacah] = (Math.pow(c, 0.5) * maks) | 0;
                k[cacah++] = (Math.pow(c, 1 / 3) * maks) | 0;
            }
        }
        let s = ascii + "\x80";
        while (s.length % 64 - 56) { s += "\x00"; }
        for (let i = 0; i < s.length; i++) { kata[i >> 2] |= s.charCodeAt(i) << ((3 - i) % 4) * 8; }
        kata[kata.length] = (bitPanjang / maks) | 0; kata[kata.length] = bitPanjang;
        for (let j = 0; j < kata.length;) {
            const wd = kata.slice(j, j += 16); const lama = hash; hash = hash.slice(0, 8);
            for (let i = 0; i < 64; i++) {
                const w15 = wd[i - 15], w2 = wd[i - 2]; const a = hash[0], e = hash[4];
                const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i]
                    + (wd[i] = i < 16 ? wd[i] : (wd[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + wd[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
                const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
            }
            for (let i = 0; i < 8; i++) { hash[i] = (hash[i] + lama[i]) | 0; }
        }
        for (let i = 0; i < 8; i++) { for (let j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; hasil += (b < 16 ? 0 : "") + b.toString(16); } }
        return hasil;
    }
    const sandi = (p) => "sha256:" + sha256(p);

    /* ---------- penyimpanan ---------- */
    const DB = { d: null };
    const tabel = (n) => DB.d[n];
    const cari = (n, pk, id) => DB.d[n].find((r) => r[pk] === Number(id)) || null;

    function simpan() {
        try { localStorage.setItem(KUNCI, JSON.stringify(DB.d)); }
        catch (e) { toast("Penyimpanan browser penuh. Hapus beberapa foto lalu coba lagi.", "danger"); return false; }
        return true;
    }
    function idBaru(n, pk) { return DB.d[n].reduce((m, r) => Math.max(m, r[pk]), 0) + 1; }
    function tambah(n, pk, obj) { obj[pk] = idBaru(n, pk); DB.d[n].push(obj); simpan(); return obj; }
    function hapusBaris(n, pred) { DB.d[n] = DB.d[n].filter((r) => !pred(r)); }

    function perluasSeed(seed) {
        const t = hariIni();
        const ganti = (v) => {
            if (typeof v !== "string") { return v; }
            const m = /^@(-?\d+)(?: (\d\d:\d\d:\d\d))?$/.exec(v);
            if (!m) { return v; }
            const tg = tambahHari(t, parseInt(m[1], 10));
            return m[2] ? tg + " " + m[2] : tg;
        };
        const hasil = {};
        Object.keys(seed).forEach((n) => { hasil[n] = seed[n].map((r) => { const b = {}; Object.keys(r).forEach((k) => { b[k] = ganti(r[k]); }); return b; }); });
        return hasil;
    }

    function muatSeed() {
        const dariFile = () => (w.SEED_DATA ? Promise.resolve(w.SEED_DATA) : Promise.reject(new Error("seed")));
        if (w.location.protocol === "file:" || typeof w.fetch !== "function") { return dariFile(); }
        return fetch(APP.root + "data/seed.json", { cache: "no-store" }).then((r) => { if (!r.ok) { throw new Error("http"); } return r.json(); }).catch(dariFile);
    }

    const siap = new Promise((selesai, gagal) => {
        let ada = null;
        try { ada = JSON.parse(localStorage.getItem(KUNCI) || "null"); } catch (e) { ada = null; }
        if (ada && ada.pesanan) { DB.d = ada; selesai(); return; }
        muatSeed().then((s) => { DB.d = perluasSeed(s); simpan(); selesai(); }).catch(gagal);
    });
    function reset() { localStorage.removeItem(KUNCI); sessionStorage.removeItem("jahit.staf"); localStorage.removeItem("jahit.pelanggan"); w.location.reload(); }

    /* ---------- tampilan kecil: toast dan gambar ---------- */
    function toast(pesan, jenis) {
        let wadah = document.getElementById("toastNotif");
        if (!wadah) { wadah = document.createElement("div"); wadah.id = "toastNotif"; wadah.className = "toast-notif d-print-none"; document.body.append(wadah); }
        const k = document.createElement("div");
        k.className = "alert alert-" + (jenis || "success") + " shadow d-flex align-items-start gap-2 mb-2";
        k.setAttribute("role", "status");
        k.textContent = pesan;
        wadah.append(k);
        setTimeout(() => k.remove(), 5000);
    }
    const srcGambar = (nama) => (!nama ? "" : String(nama).indexOf("data:") === 0 ? nama : APP.root + "assets/img/model/" + nama);

    /* kecilkan foto sebelum disimpan di browser (maks 900px, JPEG) */
    function bacaGambar(berkas, lebarMaks) {
        return new Promise((ok, gagal) => {
            if (!berkas) { ok(""); return; }
            if (!/^image\/(jpeg|png|webp)$/.test(berkas.type)) { gagal(new Error("File harus berupa gambar JPG, PNG, atau WEBP.")); return; }
            if (berkas.size > 8 * 1024 * 1024) { gagal(new Error("Ukuran gambar maksimal 8 MB.")); return; }
            const fr = new FileReader();
            fr.onerror = () => gagal(new Error("Gambar tidak bisa dibaca."));
            fr.onload = () => {
                const img = new Image();
                img.onerror = () => gagal(new Error("Gambar tidak bisa dibaca."));
                img.onload = () => {
                    const skala = Math.min(1, (lebarMaks || 900) / Math.max(img.width, img.height));
                    const c = document.createElement("canvas");
                    c.width = Math.round(img.width * skala); c.height = Math.round(img.height * skala);
                    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
                    ok(c.toDataURL("image/jpeg", 0.8));
                };
                img.src = fr.result;
            };
            fr.readAsDataURL(berkas);
        });
    }

    /* ---------- relasi dan hitungan ---------- */
    const biayaTotal = (id) => tabel("biaya_tambahan").filter((b) => b.id_pesanan === id).reduce((s, b) => s + b.jumlah, 0);
    const dibayar = (id) => tabel("pembayaran").filter((b) => b.id_pesanan === id).reduce((s, b) => s + b.jumlah, 0);
    const statusBayar = (total, bayar) => (bayar <= 0 ? "Belum Bayar" : bayar >= total ? "Lunas" : "DP");
    const warnaBayar = (st) => (st === "Lunas" ? "success" : st === "DP" ? "info" : "danger");
    const warnaStatus = (st) => (st === "Menunggu" ? "dark" : st === "Proses" ? "warning" : st === "Selesai" ? "success" : "secondary");
    const STATUS = ["Menunggu", "Proses", "Selesai", "Diambil"];

    function hitungUlang(id) {
        const p = cari("pesanan", "id_pesanan", id);
        if (p) { p.total = p.jumlah * p.harga_satuan + biayaTotal(id); }
    }
    function lengkap(p) {
        const pel = cari("pelanggan", "id_pelanggan", p.id_pelanggan);
        const lay = cari("layanan", "id_layanan", p.id_layanan);
        const pj = p.id_penjahit ? cari("penjahit", "id_penjahit", p.id_penjahit) : null;
        const bayar = dibayar(p.id_pesanan);
        return Object.assign({}, p, {
            pelanggan: pel ? pel.nama : "?", telepon: pel ? pel.telepon : "", alamat: pel ? pel.alamat : "",
            layanan: lay ? lay.nama_layanan : "?", estimasi: lay ? lay.estimasi_hari : 0,
            penjahit: pj ? pj.nama : null, model: p.id_model ? cari("model_referensi", "id_model", p.id_model) : null,
            dibayar: bayar, sisa: Math.max(p.total - bayar, 0), statusBayar: statusBayar(p.total, bayar),
            ulasan: tabel("ulasan").find((u) => u.id_pesanan === p.id_pesanan) || null,
            hari: p.tgl_selesai ? selisihHari(p.tgl_selesai, hariIni()) : null,
        });
    }
    const semuaPesanan = () => tabel("pesanan").map(lengkap).sort((a, b) => b.id_pesanan - a.id_pesanan);

    function catatStatus(id, lama, baru, oleh) {
        tambah("riwayat_status", "id_riwayat", { id_pesanan: id, status_lama: lama, status_baru: baru, diubah_oleh: oleh, waktu: sekarang() });
    }

    /* ---------- aksi pesanan ---------- */
    function ubahStatus(id, baru, oleh) {
        const p = cari("pesanan", "id_pesanan", id);
        if (!p) { return { galat: "Data pesanan tidak ditemukan." }; }
        if (STATUS.indexOf(baru) < 0) { return { galat: "Status tidak valid." }; }
        if (p.status === baru) { return { galat: "Pesanan #" + id + " sudah berstatus " + baru + "." }; }
        const lama = p.status;
        p.tgl_selesai = baru === "Menunggu" || baru === "Proses" ? null : (p.tgl_selesai || hariIni());
        p.status = baru;
        catatStatus(id, lama, baru, oleh);
        simpan();
        let pesan = "Status pesanan #" + id + " diubah: " + lama + " menjadi " + baru + ".";
        const sisa = Math.max(p.total - dibayar(id), 0);
        if ((baru === "Selesai" || baru === "Diambil") && sisa > 0) { pesan += " Perhatian: masih ada sisa pembayaran " + rupiah(sisa) + "."; }
        return { pesan: pesan };
    }
    function hapusPesanan(id) {
        ["biaya_tambahan", "pembayaran", "oper_pesanan", "ukuran_pesanan", "pengingat_wa", "riwayat_status", "ulasan"].forEach((n) => hapusBaris(n, (r) => r.id_pesanan === id));
        hapusBaris("pesanan", (r) => r.id_pesanan === id);
        simpan();
    }
    function buatPesanan(d, oleh) {
        const lay = cari("layanan", "id_layanan", d.id_layanan);
        const p = tambah("pesanan", "id_pesanan", {
            id_pelanggan: d.id_pelanggan, id_layanan: d.id_layanan, id_penjahit: d.id_penjahit || null, id_model: d.id_model || null,
            gambar_referensi: d.gambar_referensi || null, jumlah: d.jumlah, harga_satuan: lay.harga, total: d.jumlah * lay.harga,
            tgl_pesan: hariIni(), tgl_selesai: d.status === "Selesai" || d.status === "Diambil" ? hariIni() : null,
            status: d.status, catatan: d.catatan || "", notif_baca: d.online ? 0 : 1,
        });
        catatStatus(p.id_pesanan, null, d.status, oleh);
        if (d.dp > 0) { tambah("pembayaran", "id_bayar", { id_pesanan: p.id_pesanan, tgl_bayar: hariIni(), jumlah: d.dp, jenis: "DP" }); }
        simpan();
        return p;
    }
    function oper(id, tujuan, alasan, dariId) {
        const p = cari("pesanan", "id_pesanan", id);
        tambah("oper_pesanan", "id_oper", { id_pesanan: id, dari_penjahit: dariId, ke_penjahit: tujuan, tgl_oper: hariIni(), alasan: alasan || "" });
        p.id_penjahit = tujuan; p.notif_baca = 0; simpan();
    }

    /* ---------- pengingat WhatsApp ---------- */
    const JENIS_WA = { diterima: "Pesanan diterima", proses: "Sedang dikerjakan", siap: "Siap diambil", ingatkan: "Belum diambil (pengingat)" };
    function jenisDefault(status, hari) {
        if (status === "Menunggu") { return "diterima"; }
        if (status === "Proses") { return "proses"; }
        return hari != null && hari >= APP.hariPengingat ? "ingatkan" : "siap";
    }
    function susunPesanWa(jenis, d, admin) {
        const bayar = d.sisa > 0 ? "Sisa pembayaran: " + rupiah(d.sisa) + "." : "Pembayaran sudah lunas.";
        const no = "#" + d.id_pesanan;
        const penutup = "\n\nSalam,\n" + admin + " - " + APP.nama;
        const sapa = "Halo kak " + d.pelanggan + ", ";
        if (jenis === "diterima") {
            return sapa + "terima kasih sudah memesan di " + APP.nama + ".\n\nPesanan jahitan kakak sudah kami terima:\n- No. pesanan: " + no + "\n- Layanan: " + d.layanan
                + "\n- Penjahit: " + (d.penjahit || "akan kami tentukan") + "\n- Total: " + rupiah(d.total) + "\n\nMohon konfirmasinya ya kak, dan kalau ada DP bisa dikirim sesuai kesepakatan. Terima kasih." + penutup;
        }
        if (jenis === "proses") {
            return sapa + "kami kabari ya. Jahitan " + d.layanan + " (pesanan " + no + ") sedang dikerjakan oleh " + (d.penjahit || "tim kami")
                + ". Perkiraan selesai sekitar " + tglIndo(tambahHari(d.tgl_pesan, d.estimasi)) + ". Nanti kami kabari lagi kalau sudah selesai ya kak. Terima kasih." + penutup;
        }
        if (jenis === "ingatkan") {
            return sapa + "kami ingin mengingatkan bahwa jahitan " + d.layanan + " (pesanan " + no + ") sudah selesai sejak " + (d.hari || 0)
                + " hari lalu dan belum diambil. " + bayar + " Mohon diambil secepatnya ya kak supaya tidak menumpuk. Kalau ada kendala, kabari kami ya. Terima kasih." + penutup;
        }
        return sapa + "kabar baik! Jahitan " + d.layanan + " (pesanan " + no + ") sudah selesai dan siap diambil di " + APP.nama + ". " + bayar + "\n\nDitunggu kedatangannya ya kak. Terima kasih." + penutup;
    }

    /* ---------- ukuran badan ---------- */
    const UKURAN = [
        ["lingkar_dada", "LD", "Lingkar Dada"], ["lingkar_pinggang", "LP", "Lingkar Pinggang"], ["lingkar_pinggul", "LPg", "Lingkar Pinggul"],
        ["lebar_bahu", "LB", "Lebar Bahu"], ["panjang_baju", "PB", "Panjang Baju"], ["panjang_lengan", "PL", "Panjang Lengan"],
        ["lingkar_lengan", "LL", "Lingkar Lengan"], ["panjang_rok", "PR", "Panjang Rok/Celana"],
    ];

    /* ---------- akun ---------- */
    const staf = () => { try { return JSON.parse(sessionStorage.getItem("jahit.staf") || "null"); } catch (e) { return null; } };
    function masukStaf(nama, sandiTeks) {
        const n = String(nama).trim().toLowerCase();
        const u = tabel("users").find((x) => x.username.toLowerCase() === n || x.nama_lengkap.toLowerCase() === n);
        if (!u || u.password !== sandi(sandiTeks)) { return null; }
        const sesi = { id_user: u.id_user, username: u.username, nama: u.nama_lengkap, peran: u.peran, id_penjahit: u.id_penjahit };
        sessionStorage.setItem("jahit.staf", JSON.stringify(sesi));
        return sesi;
    }
    const keluarStaf = () => sessionStorage.removeItem("jahit.staf");
    const idPelanggan = () => Number(localStorage.getItem("jahit.pelanggan") || 0);
    const pelangganLogin = () => { const id = idPelanggan(); return id ? cari("pelanggan", "id_pelanggan", id) : null; };
    function masukPelanggan(telepon, sandiTeks) {
        const hp = normTelepon(telepon);
        const p = tabel("pelanggan").find((x) => x.password && normTelepon(x.telepon) === hp);
        if (!p || p.password !== sandi(sandiTeks)) { return null; }
        localStorage.setItem("jahit.pelanggan", String(p.id_pelanggan));
        return p;
    }
    const keluarPelanggan = () => localStorage.removeItem("jahit.pelanggan");

    /* ---------- router hash sederhana ---------- */
    function Router(rute, tampil, tidakAda) {
        const pola = rute.map((r) => [new RegExp("^" + r[0].replace(/:[a-z]+/g, "([^/]+)") + "$"), r[1]]);
        function jalan() {
            const h = (w.location.hash || "#/").replace(/^#/, "") || "/";
            const bagian = h.split("?"); const path = bagian[0] || "/";
            const q = {}; new URLSearchParams(bagian[1] || "").forEach((v, k) => { q[k] = v; });
            for (let i = 0; i < pola.length; i++) {
                const m = pola[i][0].exec(path);
                if (m) { tampil(pola[i][1], m.slice(1).map(decodeURIComponent), q, path); return; }
            }
            tidakAda(path);
        }
        w.addEventListener("hashchange", jalan);
        return { jalan: jalan };
    }
    const tuju = (h) => { if (w.location.hash === h) { w.dispatchEvent(new HashChangeEvent("hashchange")); } else { w.location.hash = h; } };

    /* tabel jadi kartu di HP: isi label kolom ke setiap sel */
    function tumpukTabel(akar) {
        akar.querySelectorAll("table.table, .lap-t table").forEach((t) => {
            if (t.classList.contains("tanpa-tumpuk") || t.classList.contains("tabel-tumpuk")) { return; }
            const baris = t.querySelectorAll("thead tr");
            if (baris.length !== 1) { return; }
            const judul = Array.prototype.map.call(baris[0].children, (th) => th.textContent.trim());
            t.classList.add("tabel-tumpuk");
            t.querySelectorAll("tbody tr, tfoot tr").forEach((tr) => {
                let k = 0;
                Array.prototype.forEach.call(tr.children, (sel) => {
                    if (sel.colSpan > 1) { sel.classList.add("sel-penuh"); k += sel.colSpan; return; }
                    sel.setAttribute("data-label", judul[k] || ""); k += 1;
                });
            });
        });
    }

    /* grafik batang SVG buatan sendiri */
    function grafikBatang(label, nilai, judul, tinggi) {
        const W = 640, H = tinggi || 240, kiri = 52, bawah = 28, atas = 16, kanan = 8;
        const maks = Math.max.apply(null, nilai.concat([1]));
        const langkah = (function () { const k = Math.pow(10, Math.floor(Math.log10(maks))); const r = maks / k; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * k / 4 || 1; })();
        const puncak = Math.ceil(maks / langkah) * langkah;
        const area = H - atas - bawah, lebar = W - kiri - kanan, lj = lebar / label.length, lb = Math.min(lj * 0.6, 36);
        let s = '<svg class="grafik-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(judul) + '">';
        for (let v = 0; v <= puncak + 0.1; v += langkah) {
            const y = atas + area - (v / puncak) * area;
            s += '<line x1="' + kiri + '" x2="' + (W - kanan) + '" y1="' + y + '" y2="' + y + '" stroke="#2f23261a"/><text x="' + (kiri - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#766a6d">' + singkatRp(v) + "</text>";
        }
        const tampilEvery = label.length > 16 ? Math.ceil(label.length / 16) : 1;
        label.forEach((l, i) => {
            const h = (nilai[i] / puncak) * area, x = kiri + lj * i + (lj - lb) / 2, y = atas + area - h;
            s += '<rect x="' + x + '" y="' + y + '" width="' + lb + '" height="' + Math.max(h, nilai[i] > 0 ? 1 : 0) + '" rx="3" fill="#6e2f3c"><title>' + esc(l) + ": " + rupiah(nilai[i]) + "</title></rect>";
            if (i % tampilEvery === 0) { s += '<text x="' + (x + lb / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#766a6d">' + esc(l) + "</text>"; }
        });
        return s + "</svg>";
    }

    /* grafik batang bertumpuk (satu warna per penjahit), setara grafik di laporan versi PHP */
    function grafikTumpuk(label, seri, sumbuX) {
        const n = label.length, W = 900, H = 310, kiri = 68, kanan = 14, atas = 14, bawah = 58, lebar = W - kiri - kanan, tinggi = H - atas - bawah;
        const total = label.map((_, i) => seri.reduce((a, x) => a + (x.nilai[i] || 0), 0)), maks = Math.max.apply(null, total.concat([0]));
        const langkahDari = (x) => { if (x <= 0) { return 1; } const pw = Math.pow(10, Math.floor(Math.log10(x))), m = x / pw, ks = [1, 2, 2.5, 5, 10]; for (let i = 0; i < ks.length; i++) { if (m <= ks[i] + 1e-9) { return ks[i] * pw; } } return 10 * pw; };
        const langkah = langkahDari(maks > 0 ? maks / 4 : 1), puncak = langkah * 4;
        const rp = (x) => "Rp" + singkatRp(x);
        let svg = '<svg viewBox="0 0 ' + W + " " + H + '" class="lap-svg" role="img" aria-label="Grafik penghasilan" xmlns="http://www.w3.org/2000/svg">';
        for (let i = 0; i <= 4; i++) {
            const y = atas + tinggi - (tinggi * i / 4);
            svg += '<line x1="' + kiri + '" y1="' + y.toFixed(1) + '" x2="' + (W - kanan) + '" y2="' + y.toFixed(1) + '" stroke="#e7dcdd" stroke-width="1"/><text x="' + (kiri - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6f6264">' + esc(rp(langkah * i)) + "</text>";
        }
        const slot = lebar / n, lb = Math.min(slot * 0.62, 56), kecil = n > 12;
        for (let i = 0; i < n; i++) {
            const x = kiri + slot * i + (slot - lb) / 2; let dasar = atas + tinggi;
            seri.forEach((sr) => {
                const v = sr.nilai[i] || 0; if (v <= 0) { return; }
                const tb = Math.max(tinggi * v / puncak, 1); dasar -= tb;
                svg += '<rect x="' + x.toFixed(1) + '" y="' + dasar.toFixed(1) + '" width="' + lb.toFixed(1) + '" height="' + tb.toFixed(1) + '" fill="' + esc(sr.warna) + '"><title>' + esc(sr.nama + ", " + label[i] + ": " + rupiah(v)) + "</title></rect>";
            });
            svg += '<text x="' + (x + lb / 2).toFixed(1) + '" y="' + (atas + tinggi + 16) + '" text-anchor="middle" font-size="' + (kecil ? 10 : 11) + '" fill="#4f4044">' + esc(label[i]) + "</text>";
        }
        svg += '<text x="' + Math.round(kiri + lebar / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#6f6264">' + esc(sumbuX) + "</text>";
        if (maks <= 0) { svg += '<text x="' + Math.round(kiri + lebar / 2) + '" y="' + Math.round(atas + tinggi / 2) + '" text-anchor="middle" font-size="13" fill="#7a5f66">Belum ada uang masuk pada periode ini</text>'; }
        return svg + "</svg>";
    }

    w.Jahit = {
        APP: APP, siap: siap, DB: DB, tabel: tabel, cari: cari, tambah: tambah, hapusBaris: hapusBaris, simpan: simpan, reset: reset,
        esc: esc, rupiah: rupiah, singkatRp: singkatRp, bintang: bintang, pad: pad, iso: iso, hariIni: hariIni, tambahHari: tambahHari, selisihHari: selisihHari,
        tglIndo: tglIndo, sekarang: sekarang, normTelepon: normTelepon, nomorWa: nomorWa, huruf: huruf, sandi: sandi, sha256: sha256,
        toast: toast, srcGambar: srcGambar, bacaGambar: bacaGambar, STATUS: STATUS, UKURAN: UKURAN, JENIS_WA: JENIS_WA,
        biayaTotal: biayaTotal, dibayar: dibayar, statusBayar: statusBayar, warnaBayar: warnaBayar, warnaStatus: warnaStatus,
        hitungUlang: hitungUlang, lengkap: lengkap, semuaPesanan: semuaPesanan, catatStatus: catatStatus,
        ubahStatus: ubahStatus, hapusPesanan: hapusPesanan, buatPesanan: buatPesanan, oper: oper, jenisDefault: jenisDefault, susunPesanWa: susunPesanWa,
        staf: staf, masukStaf: masukStaf, keluarStaf: keluarStaf, pelangganLogin: pelangganLogin, masukPelanggan: masukPelanggan, keluarPelanggan: keluarPelanggan,
        Router: Router, tuju: tuju, tumpukTabel: tumpukTabel, grafikBatang: grafikBatang, grafikTumpuk: grafikTumpuk,
    };
})(window);
