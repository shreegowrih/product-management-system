const API = '/api/v1/products';
const LOW_STOCK_THRESHOLD = 5;
let allProducts = [];
let displayedProducts = [];
let productModal;

document.addEventListener('DOMContentLoaded', () => {
  productModal = new bootstrap.Modal(document.getElementById('productModal'));
  document.getElementById('addProductBtn').addEventListener('click', openAddModal);
  document.getElementById('refreshBtn').addEventListener('click', loadProducts);
  document.getElementById('clearFilters').addEventListener('click', clearFilters);
  document.getElementById('searchInput').addEventListener('input', applyLocalFilters);
  document.getElementById('categoryFilter').addEventListener('change', applyLocalFilters);
  document.getElementById('stockFilter').addEventListener('change', applyLocalFilters);
  document.getElementById('productForm').addEventListener('submit', saveProduct);
  document.getElementById('priceReport').addEventListener('click', runPriceReport);
  document.getElementById('categoryReport').addEventListener('click', runCategoryReport);
  document.getElementById('topStockReport').addEventListener('click', runTopStockReport);
  loadProducts();
});

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = Object.values(body).join(', ') || message;
    } catch (_) {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

async function loadProducts() {
  try {
    allProducts = await request(API);
    updateDashboard(allProducts);
    populateCategoryFilter(allProducts);
    applyLocalFilters();
    document.getElementById('reportMessage').textContent = 'Showing all saved products.';
  } catch (error) {
    showToast(error.message, true);
    document.getElementById('productTable').innerHTML =
      `<tr><td colspan="7" class="text-center py-5 text-danger">${escapeHtml(error.message)}. Check that Spring Boot and MySQL are running.</td></tr>`;
  }
}

function updateDashboard(products) {
  document.getElementById('totalProducts').textContent = products.length;
  document.getElementById('totalUnits').textContent = products.reduce((sum, p) => sum + Number(p.quantity), 0);
  document.getElementById('lowStock').textContent = products.filter(p => Number(p.quantity) < LOW_STOCK_THRESHOLD).length;
  document.getElementById('categoryCount').textContent = new Set(products.map(p => p.category.toLowerCase())).size;
}

function populateCategoryFilter(products) {
  const select = document.getElementById('categoryFilter');
  const current = select.value;
  const categories = [...new Set(products.map(p => p.category))].sort((a,b) => a.localeCompare(b));
  select.innerHTML = '<option value="">All categories</option>' +
    categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  select.value = categories.includes(current) ? current : '';
}

function applyLocalFilters() {
  const search = document.getElementById('searchInput').value.trim().toLowerCase();
  const category = document.getElementById('categoryFilter').value.toLowerCase();
  const stock = document.getElementById('stockFilter').value;
  displayedProducts = allProducts.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(search) || p.category.toLowerCase().includes(search);
    const matchesCategory = !category || p.category.toLowerCase() === category;
    const qty = Number(p.quantity);
    const matchesStock = !stock || (stock === 'low' && qty > 0 && qty < LOW_STOCK_THRESHOLD) ||
      (stock === 'available' && qty >= LOW_STOCK_THRESHOLD) || (stock === 'out' && qty === 0);
    return matchesSearch && matchesCategory && matchesStock;
  });
  renderProducts(displayedProducts);
}

function renderProducts(products) {
  const tbody = document.getElementById('productTable');
  if (!products.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-secondary">No products found. Add a product or change your filters.</td></tr>';
  } else {
    tbody.innerHTML = products.map(p => {
      const qty = Number(p.quantity);
      const status = qty === 0 ? ['Out of stock','stock-out'] :
        qty < LOW_STOCK_THRESHOLD ? ['Low stock','stock-low'] : ['In stock','stock-ok'];
      return `<tr>
        <td class="text-secondary">#${p.productId}</td>
        <td><div class="product-name">${escapeHtml(p.productName)}</div><div class="product-sub">Product ID: ${p.productId}</div></td>
        <td><span class="badge text-bg-light border">${escapeHtml(p.category)}</span></td>
        <td class="fw-semibold">₹${Number(p.price).toFixed(2)}</td>
        <td class="fw-semibold">${qty}</td>
        <td><span class="badge-stock ${status[1]}">${status[0]}</span></td>
        <td class="text-end text-nowrap">
          <button class="action-btn me-1" title="Edit" onclick="editProduct(${p.productId})"><i class="bi bi-pencil"></i></button>
          <button class="action-btn delete" title="Delete" onclick="deleteProduct(${p.productId})"><i class="bi bi-trash3"></i></button>
        </td></tr>`;
    }).join('');
  }
  document.getElementById('tableCount').textContent = `Showing ${products.length} of ${allProducts.length} products`;
}

function openAddModal() {
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  document.getElementById('modalTitle').textContent = 'Add Product';
  document.getElementById('saveBtn').textContent = 'Save Product';
  hideFormError();
  productModal.show();
}

async function editProduct(id) {
  try {
    const p = await request(`${API}/${id}`);
    document.getElementById('productId').value = p.productId;
    document.getElementById('productName').value = p.productName;
    document.getElementById('category').value = p.category;
    document.getElementById('price').value = p.price;
    document.getElementById('quantity').value = p.quantity;
    document.getElementById('modalTitle').textContent = 'Update Product';
    document.getElementById('saveBtn').textContent = 'Update Product';
    hideFormError();
    productModal.show();
  } catch (error) { showToast(error.message, true); }
}

async function saveProduct(event) {
  event.preventDefault();
  const id = document.getElementById('productId').value;
  const product = {
    productName: document.getElementById('productName').value.trim(),
    category: document.getElementById('category').value.trim(),
    price: Number(document.getElementById('price').value),
    quantity: Number(document.getElementById('quantity').value)
  };
  if (!product.productName || !product.category || !(product.price > 0) ||
      !Number.isInteger(product.quantity) || product.quantity < 0) {
    showFormError('Enter a product name and category, a price greater than 0, and a whole-number quantity of 0 or more.');
    return;
  }
  try {
    await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(product)
    });
    productModal.hide();
    showToast(id ? 'Product updated successfully.' : 'Product added successfully.');
    await loadProducts();
  } catch (error) { showFormError(error.message); }
}

async function deleteProduct(id) {
  const product = allProducts.find(p => p.productId === id);
  if (!confirm(`Delete "${product ? product.productName : 'this product'}" permanently?`)) return;
  try {
    await request(`${API}/${id}`, { method: 'DELETE' });
    showToast('Product deleted successfully.');
    await loadProducts();
  } catch (error) { showToast(error.message, true); }
}

async function runPriceReport() {
  const value = document.getElementById('minPrice').value;
  if (!value || Number(value) <= 0) return showToast('Enter a minimum price greater than 0.', true);
  await runReport(`${API}/reports/price?${new URLSearchParams({minPrice: value})}`, `Minimum price: ₹${Number(value).toFixed(2)}`);
}

async function runCategoryReport() {
  const value = document.getElementById('reportCategory').value.trim();
  if (!value) return showToast('Enter a category name.', true);
  await runReport(`${API}/reports/category?${new URLSearchParams({category: value})}`, `Category: ${value}`);
}

async function runTopStockReport() {
  const value = Number(document.getElementById('topLimit').value);
  if (!Number.isInteger(value) || value < 1 || value > 100) return showToast('Enter a limit from 1 to 100.', true);
  await runReport(`${API}/reports/top-stock?${new URLSearchParams({limit: value})}`, `Top ${value} products by stock quantity`);
}

async function runReport(url, label) {
  try {
    const results = await request(url);
    renderProducts(results);
    document.getElementById('reportMessage').textContent = `${label} — ${results.length} result(s).`;
    document.getElementById('tableCount').textContent = `Report results: ${results.length}`;
  } catch (error) { showToast(error.message, true); }
}

function clearFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('categoryFilter').value = '';
  document.getElementById('stockFilter').value = '';
  applyLocalFilters();
}

function showFormError(message) {
  const el = document.getElementById('formError');
  el.textContent = message;
  el.classList.remove('d-none');
}
function hideFormError() {
  const el = document.getElementById('formError');
  el.textContent = '';
  el.classList.add('d-none');
}
function showToast(message, isError = false) {
  document.getElementById('toastMessage').textContent = message;
  const toastEl = document.getElementById('appToast');
  toastEl.querySelector('.toast-header').classList.toggle('text-danger', isError);
  bootstrap.Toast.getOrCreateInstance(toastEl, {delay: 3500}).show();
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;'
  }[ch]));
}
