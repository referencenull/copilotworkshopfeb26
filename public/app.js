/* app.js – MotoX Pro Inventory */

let products = [];
let categories = [];
let deleteTargetId = null;
let isListView = false;

const grid         = document.getElementById('productGrid');
const emptyState   = document.getElementById('emptyState');
const searchInput  = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const addProductBtn  = document.getElementById('addProductBtn');
const productModal   = document.getElementById('productModal');
const deleteModal    = document.getElementById('deleteModal');
const productForm    = document.getElementById('productForm');
const formError      = document.getElementById('formError');
const toast          = document.getElementById('toast');
const gridViewBtn    = document.getElementById('gridViewBtn');
const listViewBtn    = document.getElementById('listViewBtn');

// ── API helpers ─────────────────────────────────────────────────────────────

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ── Data loading ─────────────────────────────────────────────────────────────

async function loadCategories() {
  categories = await api('/api/categories');
  // filter select
  const current = categoryFilter.value;
  categoryFilter.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    if (c === current) opt.selected = true;
    categoryFilter.appendChild(opt);
  });
  // datalist
  const dl = document.getElementById('categoryList');
  dl.innerHTML = '';
  categories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    dl.appendChild(opt);
  });
}

async function loadProducts() {
  const search   = searchInput.value.trim();
  const category = categoryFilter.value;
  const params   = new URLSearchParams();
  if (search)            params.set('search', search);
  if (category !== 'all') params.set('category', category);
  products = await api(`/api/products?${params}`);
  renderProducts();
  renderStats();
}

// ── Rendering ─────────────────────────────────────────────────────────────────

function renderStats() {
  const allRes = fetch('/api/products').then(r => r.json());
  allRes.then(all => {
    document.getElementById('statTotal').textContent  = all.length;
    document.getElementById('statItems').textContent  = all.reduce((s, p) => s + p.quantity, 0);
    document.getElementById('statLow').textContent    = all.filter(p => p.quantity < 10).length;
    const val = all.reduce((s, p) => s + p.price * p.quantity, 0);
    document.getElementById('statValue').textContent  = '€' + val.toLocaleString('en-IE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  });
}

function renderProducts() {
  grid.innerHTML = '';
  if (products.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');
  products.forEach(p => grid.appendChild(createCard(p)));
}

function createCard(p) {
  const isLow = p.quantity < 10;
  const card  = document.createElement('div');
  card.className = 'product-card' + (isLow ? ' low-stock' : '');
  card.dataset.id = p.id;

  card.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-name">${esc(p.name)}</div>
        <div class="card-sku">${esc(p.sku)}</div>
      </div>
      <div class="card-category">${esc(p.category)}</div>
    </div>
    ${p.description ? `<div class="card-description">${esc(p.description)}</div>` : ''}
    <div class="card-footer">
      <div class="card-price"><span>€</span>${Number(p.price).toFixed(2)}</div>
      <div class="qty-control">
        <button class="qty-btn" data-action="dec" data-id="${p.id}" title="Decrease quantity">−</button>
        <span class="qty-value${isLow ? ' low' : ''}" id="qty-${p.id}">${p.quantity}</span>
        <button class="qty-btn" data-action="inc" data-id="${p.id}" title="Increase quantity">+</button>
      </div>
    </div>
    <div class="card-actions">
      <button class="btn-icon" data-action="edit" data-id="${p.id}" title="Edit product">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11.5 2.5l2 2-8 8H3.5v-2l8-8z"/><path d="M10 4l2 2"/></svg>
      </button>
      <button class="btn-icon danger" data-action="delete" data-id="${p.id}" title="Delete product">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 7v5M10 7v5"/><rect x="3" y="4" width="10" height="9" rx="1"/></svg>
      </button>
    </div>`;
  return card;
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Event delegation on the grid ────────────────────────────────────────────

grid.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;

  if (action === 'inc' || action === 'dec') {
    const p = products.find(x => x.id == id);
    if (!p) return;
    const newQty = action === 'inc' ? p.quantity + 1 : Math.max(0, p.quantity - 1);
    try {
      const updated = await api(`/api/products/${id}/quantity`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: newQty }),
      });
      p.quantity = updated.quantity;
      const span = document.getElementById(`qty-${id}`);
      if (span) {
        span.textContent = updated.quantity;
        span.className = 'qty-value' + (updated.quantity < 10 ? ' low' : '');
      }
      const card = grid.querySelector(`.product-card[data-id="${id}"]`);
      if (card) card.className = 'product-card' + (updated.quantity < 10 ? ' low-stock' : '');
      renderStats();
    } catch (err) {
      showToast(err.message, true);
    }
    return;
  }

  if (action === 'edit') {
    const p = products.find(x => x.id == id);
    if (p) openEditModal(p);
    return;
  }

  if (action === 'delete') {
    const p = products.find(x => x.id == id);
    if (p) openDeleteModal(p);
  }
});

// ── Add / Edit modal ─────────────────────────────────────────────────────────

function openAddModal() {
  document.getElementById('modalTitle').textContent = 'Add Product';
  document.getElementById('saveBtn').textContent    = 'Add Product';
  document.getElementById('productId').value  = '';
  productForm.reset();
  hideFormError();
  productModal.classList.remove('hidden');
  document.getElementById('fname').focus();
}

function openEditModal(p) {
  document.getElementById('modalTitle').textContent = 'Edit Product';
  document.getElementById('saveBtn').textContent    = 'Save Changes';
  document.getElementById('productId').value    = p.id;
  document.getElementById('fname').value        = p.name;
  document.getElementById('fsku').value         = p.sku;
  document.getElementById('fcategory').value    = p.category;
  document.getElementById('fprice').value       = p.price;
  document.getElementById('fquantity').value    = p.quantity;
  document.getElementById('fdescription').value = p.description || '';
  hideFormError();
  productModal.classList.remove('hidden');
  document.getElementById('fname').focus();
}

function closeProductModal() { productModal.classList.add('hidden'); }

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideFormError();
  const id       = document.getElementById('productId').value;
  const payload  = {
    name:        document.getElementById('fname').value.trim(),
    sku:         document.getElementById('fsku').value.trim(),
    category:    document.getElementById('fcategory').value.trim(),
    price:       parseFloat(document.getElementById('fprice').value),
    quantity:    parseInt(document.getElementById('fquantity').value, 10),
    description: document.getElementById('fdescription').value.trim(),
  };
  if (!payload.name || !payload.sku || !payload.category || isNaN(payload.price) || isNaN(payload.quantity)) {
    showFormError('Please fill in all required fields.');
    return;
  }
  try {
    if (id) {
      await api(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Product updated successfully');
    } else {
      await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Product added successfully');
    }
    closeProductModal();
    await loadCategories();
    await loadProducts();
  } catch (err) {
    showFormError(err.message);
  }
});

addProductBtn.addEventListener('click', openAddModal);
document.getElementById('modalClose').addEventListener('click', closeProductModal);
document.getElementById('cancelBtn').addEventListener('click', closeProductModal);
productModal.addEventListener('click', e => { if (e.target === productModal) closeProductModal(); });

// ── Delete modal ─────────────────────────────────────────────────────────────

function openDeleteModal(p) {
  deleteTargetId = p.id;
  document.getElementById('deleteProductName').textContent = p.name;
  deleteModal.classList.remove('hidden');
}
function closeDeleteModal() { deleteModal.classList.add('hidden'); deleteTargetId = null; }

document.getElementById('deleteModalClose').addEventListener('click', closeDeleteModal);
document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteModal);
deleteModal.addEventListener('click', e => { if (e.target === deleteModal) closeDeleteModal(); });

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
  if (!deleteTargetId) return;
  try {
    await api(`/api/products/${deleteTargetId}`, { method: 'DELETE' });
    showToast('Product deleted');
    closeDeleteModal();
    await loadCategories();
    await loadProducts();
  } catch (err) {
    showToast(err.message, true);
    closeDeleteModal();
  }
});

// ── View toggle ───────────────────────────────────────────────────────────────

gridViewBtn.addEventListener('click', () => {
  isListView = false;
  grid.classList.remove('list-view');
  gridViewBtn.classList.add('active');
  listViewBtn.classList.remove('active');
});
listViewBtn.addEventListener('click', () => {
  isListView = true;
  grid.classList.add('list-view');
  listViewBtn.classList.add('active');
  gridViewBtn.classList.remove('active');
});

// ── Search & filter ───────────────────────────────────────────────────────────

let searchTimeout;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(loadProducts, 300);
});
categoryFilter.addEventListener('change', loadProducts);

// ── Toast ─────────────────────────────────────────────────────────────────────

let toastTimer;
function showToast(msg, isError = false) {
  toast.textContent = msg;
  toast.className   = 'toast' + (isError ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ── Form error ────────────────────────────────────────────────────────────────

function showFormError(msg) {
  formError.textContent = msg;
  formError.classList.remove('hidden');
}
function hideFormError() { formError.classList.add('hidden'); }

// ── Keyboard shortcuts ────────────────────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeProductModal();
    closeDeleteModal();
  }
});

// ── Init ──────────────────────────────────────────────────────────────────────

(async () => {
  await loadCategories();
  await loadProducts();
})();
