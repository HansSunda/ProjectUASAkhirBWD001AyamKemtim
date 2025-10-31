// =======================
//  PAKET HEMAT – FIXED
// =======================

// Qty Paket
let paketQty = 1;

function changePaketQty(val) {
    paketQty = Math.max(1, paketQty + val);
    document.getElementById('paketQty').textContent = paketQty;
}

function addPaketToCart() {
    const paket = document.querySelector('input[name="paket"]:checked');
    const ayam = document.querySelector('input[name="jenisAyam"]:checked');
    const sambal = document.querySelector('input[name="sambal"]:checked');

    if (!paket || !ayam || !sambal) {
        alert("Mohon pilih paket, jenis ayam, dan sambal.");
        return;
    }

    // Tentukan harga paket
    let harga = 0;
    let paketName = "";

    switch (paket.value) {
        case "A": harga = 23000; paketName = "Paket Hemat A"; break;
        case "B": harga = 25000; paketName = "Paket Hemat B"; break;
        case "C": harga = 27000; paketName = "Paket Hemat C"; break;
    }

    // Name internal (harus KONSISTEN agar merge qty bekerja)
    const internalName = paketName + " - " + ayam.value;

    // Cart.js akan membuat displayName sendiri
    addToCart(
        internalName,        // name → dipakai untuk pencocokan item
        harga,               // price
        true,                // withRice
        paketQty,            // qty
        1,                   // riceCount = 1 (nasi bawaan paket)
        sambal.value         // sambalType
    );

    // Tutup offcanvas
    const offcanvas = document.querySelector('#paketHematCanvas');
    bootstrap.Offcanvas.getInstance(offcanvas).hide();

    // Reset qty
    paketQty = 1;
    document.getElementById('paketQty').textContent = 1;

    // Reset pilihan input
    document.querySelectorAll('input[name="paket"], input[name="jenisAyam"], input[name="sambal"]')
        .forEach(el => el.checked = false);
}
