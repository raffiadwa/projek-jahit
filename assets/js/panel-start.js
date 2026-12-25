/* panel-start.js : menjalankan panel setelah semua skrip dan data siap */
(function (w) {
    "use strict";
    w.addEventListener("load", function () {
        w.Jahit.siap.then(function () { w.PanelUI.mulai(); }).catch(function () {
            document.getElementById("app").innerHTML = '<div class="container my-5"><div class="alert alert-danger">Data awal gagal dimuat. Muat ulang halaman.</div></div>';
        });
    });
})(window);
