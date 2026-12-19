/* ==========================================================================
   Cevia — Frontend API Client
   Owner: member 3
   Shared fetch() helpers for Products and Orders so every page talks to the
   Express + MongoDB backend instead of hardcoded Phase 1 data.
   ========================================================================== */

// api address
const LIVE_SERVER_PORTS = new Set(['5500', '5501', '3000', '8080']);

const API_BASE_URL =
  window.CEVIA_API_URL ||
  (window.location.protocol === 'file:' ||
  LIVE_SERVER_PORTS.has(window.location.port)
    ? 'http://localhost:5000/api'
    : '/api');

// _id -> id
function normalizeProduct(product) {
  if (!product || typeof product !== 'object') return product;
  return {
    ...product,
    id: product._id || product.id
  };
}

// build the ?query string
function buildQueryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      search.set(key, String(value).trim());
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// main fetch function
async function apiRequest(endpoint, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {})
  };

  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && data.error) ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    if (data && typeof data === 'object' && data.details) {
      error.details = data.details;
    }
    throw error;
  }

  return data;
}

/* ---------- Products API ---------- */

async function fetchProducts(filters = {}) {
  const qs = buildQueryString({
    category: filters.category,
    gender: filters.gender
  });
  const products = await apiRequest(`/products${qs}`);
  return Array.isArray(products) ? products.map(normalizeProduct) : [];
}

async function fetchProductById(id) {
  if (!id) {
    const error = new Error('Product ID is required');
    error.status = 400;
    throw error;
  }
  const product = await apiRequest(`/products/${encodeURIComponent(String(id).trim())}`);
  return normalizeProduct(product);
}

async function fetchFeaturedProducts(limit = 4) {
  const allProducts = await fetchProducts();
  const featured = allProducts.filter((product) => product.featured);
  return typeof limit === 'number' && limit > 0 ? featured.slice(0, limit) : featured;
}

async function createProduct(productData) {
  const created = await apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(productData)
  });
  return normalizeProduct(created);
}

async function updateProduct(id, productData) {
  const updated = await apiRequest(`/products/${encodeURIComponent(String(id).trim())}`, {
    method: 'PUT',
    body: JSON.stringify(productData)
  });
  return normalizeProduct(updated);
}

async function deleteProduct(id) {
  return apiRequest(`/products/${encodeURIComponent(String(id).trim())}`, {
    method: 'DELETE'
  });
}

/* ---------- Orders API ---------- */

async function fetchOrders(filters = {}) {
  const qs = buildQueryString({
    status: filters.status,
    email: filters.email
  });
  return apiRequest(`/orders${qs}`);
}

async function fetchOrderById(id) {
  if (!id) {
    const error = new Error('Order ID is required');
    error.status = 400;
    throw error;
  }
  return apiRequest(`/orders/${encodeURIComponent(String(id).trim())}`);
}

async function createOrder(orderData) {
  return apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData)
  });
}

// export functions
window.CeviaAPI = {
  API_BASE_URL,
  apiRequest,
  normalizeProduct,
  fetchProducts,
  fetchProductById,
  fetchFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchOrders,
  fetchOrderById,
  createOrder
};
