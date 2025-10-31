// search.js - Live Search Dropdown

const menuData = [
  { name: "AYAM GEPREK", slug: "ayam-geprek", price: "13K" },
  { name: "AYAM PENYET", slug: "ayam-penyet", price: "15K" },
  { name: "NASI GORENG", slug: "nasi-goreng", price: "13K" },
  { name: "NASI GILA", slug: "nasi-gila", price: "13K"},
  { name: "NASI CAMPUR", slug: "nasi-campur", price: "12K" },
  { name: "NASI KUNING", slug: "nasi-kuning", price: "10K"},
  { name: "INDOMIE GORENG", slug: "indomie-goreng", price: "10K" },
  { name: "INDOMIE NYEMEK", slug: "indomie-nyemek", price: "10K"},
  { name: "RISOL", slug: "risol", price: "5K" },
  { name: "PEYEK", slug: "peyek", price: "3K"},
  { name: "KERIPIK PISANG", slug: "keripik-pisang", price: "5K"},
  { name: "KERIPIK ASIN", slug: "keripik-asin", price: "7K"},
  { name: "KACANG", slug: "kacang", price: "5K"},
  { name: "BASRENG", slug: "basreng", price: "5K"},
  { name: "MAKARONI", slug: "makaroni", price: "5K"},
  { name: "ES TEH", slug: "es-teh", price: "5K" },
  { name: "KOPI", slug: "kopi", price: "5K" },
  { name: "JUS ALPUKAT", slug: "jus-alpukat", price: "10K"},
  { name: "JUS SIRSAK", slug: "jus-sirsak", price: "10K"},
  { name: "ES JERUK", slug: "es-jeruk", price: "7K"},
  { name: "JUS MANGGA", slug: "jus-mangga", price: "10K"},
];

let searchTimeout;

function liveSearch() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const dropdown = document.getElementById('search-dropdown');
  const results = document.getElementById('search-results');

  clearTimeout(searchTimeout);

  if (!query) {
    dropdown.style.display = 'none';
    return;
  }

  searchTimeout = setTimeout(() => {
    const matches = menuData.filter(item => 
      item.name.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      results.innerHTML = '<div class="p-3 text-muted small">Tidak ditemukan</div>';
      dropdown.style.display = 'block';
      return;
    }

    results.innerHTML = matches.map(item => `
      <a href="detail-menu/detail-${item.slug}.html" class="d-block p-3 border-bottom text-decoration-none text-dark hover-bg-light">
        <div class="d-flex justify-content-between align-items-center">
          <strong>${item.name}</strong>
          <span class="text-danger fw-bold">${item.price}</span>
        </div>
      </a>
    `).join('');

    dropdown.style.display = 'block';
  }, 200); // delay 200ms
}

function clearSearch() {
  document.getElementById('search-input').value = '';
  document.getElementById('search-dropdown').style.display = 'none';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('search-input');
  if (input) {
    input.addEventListener('input', liveSearch);
    input.addEventListener('focus', liveSearch);
  }

  // Tutup dropdown saat klik di luar
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('search-dropdown');
    const searchForm = document.querySelector('form.d-flex');
    if (!searchForm.contains(e.target)) {
      dropdown.style.display = 'none';
    }
  });
});