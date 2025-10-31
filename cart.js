/* ======================================================================
   CART SYSTEM – AYAM PENYET KEMANG TIMUR
   Versi terbaru: stabil, kompatibel, mendukung paket hemat + ongkir + WA
   ====================================================================== */

/* ============================
   1. DATA ONGKIR
   ============================ */
const ongkirData = {
  "pejaten barat": 5000, "pejaten timur": 5000, "ps minggu": 7000,
  "pancoran": 10000, "tebet": 12000, "setiabudi": 15000,
  "cilandak": 8000, "jagakarsa": 9000, "ragunan": 8500,
  "kemang": 6000, "mampang": 11000, "kuningan": 13000,
  "blok m": 14000, "cibinong": 100000
};

/* ============================
   2. AMBIL & SIMPAN CART
   ============================ */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

/* ============================
   3. TAMBAH ITEM KE CART
   ============================ */
window.addToCart = function (name, price, withRice = false, qty = 1, riceCount = 0, sambalType = 'merah') {

  if (!name || price == null) return false;

  const ricePrice = Number(riceCount) * 5000;
  const totalPrice = Number(price) + ricePrice;
  const sambalLabel = sambalType === "ijo" ? "IJO" : "MERAH";

  const displayName =
    riceCount > 0
      ? `${name} + ${riceCount} Nasi (${sambalLabel})`
      : `${name} (${sambalLabel})`;

  const cart = getCart();

  // Cek apakah item sama sudah ada
  const found = cart.find(
    (item) =>
      item.name === name &&
      item.riceCount === Number(riceCount) &&
      item.sambalType === sambalType
  );

  if (found) {
    found.qty += Number(qty);
  } else {
    cart.push({
      name,
      price: Number(price),
      ricePrice,
      riceCount: Number(riceCount),
      withRice,
      sambalType,
      displayName,
      totalPrice,
      qty: Number(qty)
    });
  }

  saveCart(cart);
  window.updateCartBadge();
  window.showToast(`${displayName} (${qty}x) ditambahkan!`);
  return true;
};

/* ============================
   4. UPDATE BADGE KERANJANG
   ============================ */
window.updateCartBadge = function () {
  const badge = document.getElementById("cart-badge");
  if (!badge) return;

  const totalQty = getCart().reduce((a, b) => a + b.qty, 0);

  badge.textContent = totalQty;
  badge.style.display = totalQty > 0 ? "inline-block" : "none";
};

/* ============================
   5. RENDER CART
   ============================ */
function renderCartInto(containerId, totalId, editable) {
  const cont = document.getElementById(containerId);
  const totalEl = document.getElementById(totalId);

  if (!cont || !totalEl) return;

  const cart = getCart();

  if (cart.length === 0) {
    cont.innerHTML = `
      <div class="text-center py-5">
        <img src="assets/keranjang kosong.jpg" width="120" class="opacity-50 mb-3">
        <h5 class="text-muted">Keranjang Anda Kosong</h5>
        <a href="menu.html" class="btn btn-danger mt-3 px-4">Lihat Menu</a>
      </div>`;
    totalEl.textContent = "Rp 0";
    return;
  }

  let html = "";
  let total = 0;

  cart.forEach((item, i) => {
    const subtotal = item.totalPrice * item.qty;
    total += subtotal;

    const sambalIcon =
      item.sambalType === "ijo"
        ? `<i class="bi bi-droplet-fill text-success"></i>`
        : `<i class="bi bi-droplet-fill text-danger"></i>`;

    html += `
      <div class="d-flex justify-content-between align-items-center p-3 bg-white rounded shadow-sm mb-3">
        <div>
          <h6 class="fw-bold">${item.displayName}</h6>

          <small class="text-muted d-flex gap-2 align-items-center">
            ${
              editable
                ? `
              <button class="btn btn-sm btn-outline-secondary" onclick="window.changeCartQty(${i}, -1)">−</button>
              <span class="fw-bold">${item.qty}</span>
              <button class="btn btn-sm btn-outline-secondary" onclick="window.changeCartQty(${i}, 1)">+</button>
            `
                : `<span class="fw-bold">${item.qty}x</span>`
            }
            × Rp ${item.totalPrice.toLocaleString("id-ID")}
          </small>

          ${
            item.riceCount > 0
              ? `<br><small class="text-success"><i class="bi bi-check-circle"></i> +${item.riceCount} Nasi</small>`
              : ""
          }

          <br><small>${sambalIcon} Sambal ${item.sambalType.toUpperCase()}</small>
        </div>

        <div class="text-end">
          <span class="fw-bold text-danger">Rp ${subtotal.toLocaleString(
            "id-ID"
          )}</span>
          ${
            editable
              ? `<button class="btn btn-sm text-danger ms-3" onclick="window.removeFromCart(${i})">×</button>`
              : ""
          }
        </div>
      </div>
    `;
  });

  cont.innerHTML = html;
  totalEl.textContent = `Rp ${total.toLocaleString("id-ID")}`;
}

/* Wrapper */
window.renderCart = renderCartInto;

/* ============================
   6. UBAH QTY & HAPUS ITEM
   ============================ */
window.changeCartQty = function (index, delta) {
  const cart = getCart();
  if (!cart[index]) return;

  cart[index].qty = Math.max(1, cart[index].qty + delta);
  saveCart(cart);
  renderIfPresent();
  window.updateCartBadge();
};

window.removeFromCart = function (index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);

  renderIfPresent();
  window.updateCartBadge();
  window.showToast("Item dihapus dari keranjang!");
};

/* otomatis render sesuai halaman */
function renderIfPresent() {
  if (document.getElementById("cart-items"))
    renderCartInto("cart-items", "total-amount", true);

  if (document.getElementById("checkout-cart-items"))
    renderCartInto("checkout-cart-items", "checkout-total", false);
}

/* ============================
   7. ONGKIR & PAYMENT
   ============================ */
window.calculateOngkir = function () {
  const select = document.getElementById("kelurahan");
  const ongkirEl = document.getElementById("ongkir-display");
  if (!select || !ongkirEl) return;

  const val = select.value.toLowerCase();
  window.ongkir = ongkirData[val] || 0;

  ongkirEl.textContent = `Rp ${window.ongkir.toLocaleString("id-ID")}`;
  updateFinalTotal();
};

window.selectPayment = function (method, fee) {
  window.selectedPayment = { method, fee };

  document.querySelectorAll(".payment-btn").forEach((btn) => {
    btn.classList.remove("btn-success", "text-white");
    btn.classList.add("border");
  });

  const active = document.querySelector(
    `.payment-btn[data-method="${method}"]`
  );
  if (active) {
    active.classList.add("btn-success", "text-white");
    active.classList.remove("border");
  }

  updateFinalTotal();
};

function updateFinalTotal() {
  const cart = getCart();
  const subtotal = cart.reduce(
    (sum, item) => sum + item.totalPrice * item.qty,
    0
  );

  const fee = window.selectedPayment?.fee ?? 0;
  const final = subtotal + fee + (window.ongkir || 0);

  const out = document.getElementById("final-total");
  if (out) out.textContent = `Rp ${final.toLocaleString("id-ID")}`;

  const info = document.getElementById("fee-info");
  if (info)
    info.textContent =
      fee || window.ongkir
        ? `Biaya tambahan: Rp ${(fee + window.ongkir).toLocaleString(
            "id-ID"
          )}`
        : "Tanpa biaya tambahan";
}

/* ============================
   8. TOAST
   ============================ */
window.showToast = function (message) {
  const box = document.createElement("div");
  box.className = "position-fixed bottom-0 end-0 p-3";
  box.style.zIndex = "9999";

  box.innerHTML = `
    <div class="toast text-white bg-success">
      <div class="toast-body">${message}</div>
    </div>
  `;

  document.body.appendChild(box);
  const toast = new bootstrap.Toast(box.querySelector(".toast"));
  toast.show();
  setTimeout(() => box.remove(), 2500);
};

/* ============================
   9. KIRIM WHATSAPP
   ============================ */
window.sendToWhatsApp = function () {
  const nama = document.getElementById("nama")?.value;
  const wa = document.getElementById("wa")?.value;
  const alamat = document.getElementById("alamat")?.value;

  const kelSelect = document.getElementById("kelurahan");
  const kelText = kelSelect?.options[kelSelect.selectedIndex]?.text || "";

  if (!nama || !wa || !alamat || !kelSelect.value || getCart().length === 0) {
    alert("Lengkapi semua data!");
    return;
  }

  const cart = getCart();

  let pesan = `*PESANAN BARU*\n\nNama: ${nama}\nWA: ${wa}\nAlamat: ${alamat}, ${kelText}\n\n*Pesanan:*\n`;

  let subtotal = 0;

  cart.forEach((item) => {
    const totalItem = item.totalPrice * item.qty;
    subtotal += totalItem;
    pesan += `- ${item.displayName} (${item.qty}x) = Rp ${totalItem.toLocaleString(
      "id-ID"
    )}\n`;
  });

  const total = subtotal + (window.selectedPayment?.fee || 0) + (window.ongkir || 0);

  pesan += `\nSubtotal: Rp ${subtotal.toLocaleString("id-ID")}`;
  pesan += `\nTotal Akhir: Rp ${total.toLocaleString("id-ID")}`;
  pesan += `\nPembayaran: ${(window.selectedPayment?.method || "cash").toUpperCase()}\n`;

  window.open(
    `https://wa.me/6289687897055?text=${encodeURIComponent(pesan)}`,
    "_blank"
  );
};

/* ============================
   10. INIT
   ============================ */
document.addEventListener("DOMContentLoaded", () => {
  window.updateCartBadge();
  renderIfPresent();
});
