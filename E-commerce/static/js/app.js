/* ─── LUXE E-Commerce JS ─── */

const API = '';  // same origin, Flask serves everything
let currentPage = 1;
let currentCategory = 'all';
let currentSort = 'id';
let searchQuery = '';
let modalQty = 1;
let currentProductId = null;

// ─── Init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadProducts();
  loadCart();
  initSearch();
});

// ─── Categories ──────────────────────────────────────────────────────────────

async function loadCategories() {
  try {
    const res = await fetch(`${API}/api/categories`);
    const cats = await res.json();
    const row = document.getElementById('categoriesRow');

    cats.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'cat-chip';
      btn.dataset.cat = cat.slug;
      btn.innerHTML = `${cat.icon} ${cat.name} <span style="color:var(--text-muted);font-size:11px">(${cat.product_count})</span>`;
      btn.onclick = () => filterCategory(cat.slug);
      row.appendChild(btn);
    });
  } catch (e) {
    console.error('Error loading categories:', e);
  }
}

function filterCategory(slug) {
  currentCategory = slug;
  currentPage = 1;
  document.querySelectorAll('.cat-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === slug);
  });
  loadProducts();
  document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
}

// ─── Products ─────────────────────────────────────────────────────────────────

async function loadProducts() {
  currentSort = document.getElementById('sortSelect')?.value || 'id';
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = skeletonHTML(8);

  try {
    const params = new URLSearchParams({
      category: currentCategory,
      search: searchQuery,
      sort: currentSort,
      page: currentPage,
      limit: 12
    });

    const res = await fetch(`${API}/api/products?${params}`);
    const data = await res.json();

    if (!data.products.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted)">
        <div style="font-size:3rem;margin-bottom:1rem">🔍</div>
        <p>No products found. Try a different filter.</p>
      </div>`;
      document.getElementById('pagination').innerHTML = '';
      return;
    }

    grid.innerHTML = data.products.map(renderProductCard).join('');
    renderPagination(data.page, data.pages);
  } catch (e) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--red)">
      <p>⚠️ Could not load products. Make sure the Flask server is running on port 5000.</p>
    </div>`;
  }
}

function renderProductCard(p) {
  const discount = p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0;
  const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  const outOfStock = p.stock === 0;
  const price = formatPrice(p.price);
  const origPrice = p.original_price ? formatPrice(p.original_price) : '';

  return `
    <div class="product-card ${outOfStock ? 'out-of-stock' : ''}" onclick="openProductModal(${p.id})">
      <div class="product-img-wrap">
        <img src="${p.image_url || 'https://via.placeholder.com/400'}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400'"/>
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        ${outOfStock ? `<span class="product-badge" style="background:var(--red)">Out of Stock</span>` : ''}
      </div>
      <div class="product-body">
        <div class="product-cat">${p.category_name || 'Uncategorized'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="rating-count">${p.rating} (${p.reviews_count?.toLocaleString()})</span>
        </div>
        <div class="product-price">
          <span class="price-current">₹${price}</span>
          ${origPrice ? `<span class="price-original">₹${origPrice}</span>` : ''}
          ${discount > 0 ? `<span class="price-discount">−${discount}%</span>` : ''}
        </div>
        <button class="add-cart-btn" onclick="event.stopPropagation();addToCart(${p.id}, '${p.name.replace(/'/g,"\\'")}')">
          ${outOfStock ? 'Out of Stock' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  `;
}

function renderPagination(page, pages) {
  if (pages <= 1) { document.getElementById('pagination').innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
  }
  document.getElementById('pagination').innerHTML = html;
}

function goPage(p) {
  currentPage = p;
  loadProducts();
  document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
}

function scrollToProducts() {
  document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
}

// ─── Product Modal ────────────────────────────────────────────────────────────

async function openProductModal(id) {
  currentProductId = id;
  modalQty = 1;
  document.getElementById('productOverlay').classList.add('show');
  document.getElementById('productModal').innerHTML = '<div style="padding:3rem;text-align:center;color:var(--text-muted)">Loading...</div>';

  try {
    const res = await fetch(`${API}/api/products/${id}`);
    const p = await res.json();
    const discount = p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0;
    const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));

    document.getElementById('productModal').innerHTML = `
      <button class="close-btn" style="position:absolute;top:1rem;right:1rem;z-index:1" onclick="closeProductModal()">✕</button>
      <div class="product-modal-grid">
        <div class="product-modal-img">
          <img src="${p.image_url}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/400'"/>
        </div>
        <div class="product-modal-info">
          <div class="product-cat">${p.category_name}</div>
          <h2>${p.name}</h2>
          <div class="product-rating" style="margin-bottom:1rem">
            <span class="stars">${stars}</span>
            <span class="rating-count">${p.rating} (${p.reviews_count?.toLocaleString()} reviews)</span>
          </div>
          <p class="product-modal-desc">${p.description}</p>
          <div class="modal-price-row">
            <span class="modal-price">₹${formatPrice(p.price)}</span>
            ${p.original_price ? `<span class="modal-old-price">₹${formatPrice(p.original_price)}</span>` : ''}
            ${discount > 0 ? `<span class="price-discount">−${discount}% off</span>` : ''}
          </div>
          <div class="modal-qty-row">
            <label>Qty:</label>
            <button class="qty-btn" onclick="changeModalQty(-1)">−</button>
            <span class="qty-val" id="modalQtyVal">1</span>
            <button class="qty-btn" onclick="changeModalQty(1)">+</button>
            <span style="font-size:13px;color:var(--text-muted)">${p.stock} in stock</span>
          </div>
          <button class="modal-add-btn" onclick="addToCart(${p.id}, '${p.name.replace(/'/g,"\\'")}', document.getElementById('modalQtyVal').textContent)">
            🛒 Add to Cart
          </button>
        </div>
      </div>
    `;
    document.getElementById('productModal').style.position = 'relative';
  } catch (e) {
    document.getElementById('productModal').innerHTML = '<div style="padding:2rem;color:var(--red)">Error loading product.</div>';
  }
}

function changeModalQty(delta) {
  const el = document.getElementById('modalQtyVal');
  if (!el) return;
  let qty = parseInt(el.textContent) + delta;
  if (qty < 1) qty = 1;
  if (qty > 99) qty = 99;
  el.textContent = qty;
}

function closeProductModal() {
  document.getElementById('productOverlay').classList.remove('show');
}

document.getElementById('productOverlay')?.addEventListener('click', function(e) {
  if (e.target === this) closeProductModal();
});

// ─── Cart ─────────────────────────────────────────────────────────────────────

async function loadCart() {
  try {
    const res = await fetch(`${API}/api/cart`);
    const items = await res.json();
    renderCart(items);
  } catch(e) {}
}

function renderCart(items) {
  const container = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const badge = document.getElementById('cartBadge');

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  badge.textContent = totalItems;
  badge.style.display = totalItems > 0 ? 'inline-flex' : 'none';

  if (!items.length) {
    container.innerHTML = `<div class="empty-cart"><div class="empty-icon">🛒</div><p>Your cart is empty</p></div>`;
    footer.innerHTML = '';
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.image_url}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70'"/>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${formatPrice(item.price)}</div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="updateCartItem(${item.id}, ${item.quantity - 1})">−</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn" onclick="updateCartItem(${item.id}, ${item.quantity + 1})">+</button>
        </div>
      </div>
      <button class="remove-item" onclick="removeCartItem(${item.id})" title="Remove">✕</button>
    </div>
  `).join('');

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  footer.innerHTML = `
    <div class="cart-total">
      <span>Total</span>
      <span class="cart-total-amount">₹${formatPrice(total)}</span>
    </div>
    <button class="checkout-btn" onclick="openCheckout()">Proceed to Checkout →</button>
  `;
}

async function addToCart(productId, name, qty = 1) {
  try {
    const res = await fetch(`${API}/api/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, quantity: parseInt(qty) })
    });
    if (res.ok) {
      showToast(`✓ ${name} added to cart`, 'success');
      loadCart();
      closeProductModal();
    }
  } catch(e) {
    showToast('Error adding to cart', 'error');
  }
}

async function updateCartItem(cartId, qty) {
  await fetch(`${API}/api/cart/${cartId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: qty })
  });
  loadCart();
}

async function removeCartItem(cartId) {
  await fetch(`${API}/api/cart/${cartId}`, { method: 'DELETE' });
  loadCart();
}

function toggleCart() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  const isOpen = drawer.classList.toggle('open');
  overlay.classList.toggle('show', isOpen);
  if (isOpen) loadCart();
}

// ─── Checkout ─────────────────────────────────────────────────────────────────

async function openCheckout() {
  const res = await fetch(`${API}/api/cart`);
  const items = await res.json();
  if (!items.length) { showToast('Cart is empty', 'error'); return; }

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const summaryHTML = items.map(i => `
    <div class="order-summary-row">
      <span>${i.name} ×${i.quantity}</span>
      <span>₹${formatPrice(i.price * i.quantity)}</span>
    </div>
  `).join('') + `
    <div class="order-total-row">
      <span>Total</span>
      <span>₹${formatPrice(total)}</span>
    </div>
  `;
  document.getElementById('orderSummary').innerHTML = summaryHTML;
  document.getElementById('checkoutOverlay').classList.add('show');
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('show');
}

function closeCheckout() {
  document.getElementById('checkoutOverlay').classList.remove('show');
}

async function placeOrder() {
  const name = document.getElementById('checkoutName').value.trim();
  const email = document.getElementById('checkoutEmail').value.trim();
  const address = document.getElementById('checkoutAddress').value.trim();

  if (!name || !email || !address) {
    showToast('Please fill all fields', 'error'); return;
  }

  try {
    const res = await fetch(`${API}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, address })
    });
    const data = await res.json();

    if (res.ok) {
      closeCheckout();
      document.getElementById('successMsg').textContent =
        `Order #${data.order_id} confirmed! Total: ₹${formatPrice(data.total)}. Confirmation sent to ${email}`;
      document.getElementById('successOverlay').classList.add('show');
      loadCart();
      loadProducts();
      // Clear form
      ['checkoutName','checkoutEmail','checkoutAddress'].forEach(id => document.getElementById(id).value = '');
    } else {
      showToast(data.error || 'Order failed', 'error');
    }
  } catch(e) {
    showToast('Error placing order', 'error');
  }
}

function closeSuccess() {
  document.getElementById('successOverlay').classList.remove('show');
}

// ─── Search ───────────────────────────────────────────────────────────────────

function initSearch() {
  const input = document.getElementById('searchInput');
  const suggestions = document.getElementById('searchSuggestions');
  let debounceTimer;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();

    if (q.length < 2) {
      suggestions.classList.remove('show');
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/api/search/suggestions?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data.length) {
          suggestions.innerHTML = data.map(p => `
            <div class="suggestion-item" onclick="selectSuggestion('${p.name.replace(/'/g,"\\'")}')">
              <span>${p.name}</span>
              <span class="s-price">₹${formatPrice(p.price)}</span>
            </div>
          `).join('');
          suggestions.classList.add('show');
        } else {
          suggestions.classList.remove('show');
        }
      } catch(e) {}
    }, 300);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      searchQuery = input.value.trim();
      currentPage = 1;
      suggestions.classList.remove('show');
      loadProducts();
      document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-search')) suggestions.classList.remove('show');
  });
}

function selectSuggestion(name) {
  document.getElementById('searchInput').value = name;
  searchQuery = name;
  currentPage = 1;
  document.getElementById('searchSuggestions').classList.remove('show');
  loadProducts();
  document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatPrice(n) {
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => t.className = 'toast', 2800);
}

function skeletonHTML(count) {
  return Array(count).fill(`
    <div class="skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton-line w80"></div>
        <div class="skeleton-line w60"></div>
        <div class="skeleton-line w80"></div>
      </div>
    </div>
  `).join('');
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
  document.getElementById('navbar').style.background =
    window.scrollY > 50 ? 'rgba(12,12,15,0.98)' : 'rgba(12,12,15,0.9)';
});
