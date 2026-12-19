// cart is saved in localStorage
const CART_KEY = 'cevia_cart';

// Product ids are MongoDB ObjectId strings (24 hex characters).
// Old Phase 1 entries (numeric ids) and corrupt entries are ignored,
// so the header badge always matches what the cart page can show.
const CART_ID_PATTERN = /^[a-f0-9]{24}$/i;

// get cart
function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(cart)) return [];
    return cart
      .filter(item => item && typeof item.id === 'string' && CART_ID_PATTERN.test(item.id))
      .map(item => ({ id: item.id, qty: Math.floor(Number(item.qty)) }))
      .filter(item => Number.isFinite(item.qty) && item.qty > 0);
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {}
  updateCartBadge();
}

// add to cart
function addToCart(productId, qty = 1) {
  const cart = getCart();
  const id = productId != null ? String(productId).trim() : '';
  const amount = Math.floor(Number(qty));

  if (!id || !Number.isFinite(amount) || amount <= 0) return cart;

  const existingItem = cart.find(item => String(item.id) === id);
  if (existingItem) {
    existingItem.qty += amount;
  } else {
    cart.push({ id, qty: amount });
  }

  saveCart(cart);
  return cart;
}

// change quantity
function updateCartQty(productId, qty) {
  let cart = getCart();
  const id = productId != null ? String(productId).trim() : '';
  const newQty = Math.floor(Number(qty));

  if (!id || !Number.isFinite(newQty)) return cart;

  if (newQty <= 0) {
    cart = cart.filter(item => String(item.id) !== id);
  } else {
    const item = cart.find(item => String(item.id) === id);
    if (item) item.qty = newQty;
  }

  saveCart(cart);
  return cart;
}

function removeFromCart(productId) {
  const id = productId != null ? String(productId).trim() : '';
  const cart = getCart().filter(item => String(item.id) !== id);
  saveCart(cart);
  return cart;
}

function getCartCount() {
  return getCart().reduce((total, item) => total + item.qty, 0);
}

function clearCart() {
  try {
    localStorage.removeItem(CART_KEY);
  } catch (error) {}
  updateCartBadge();
}

// update cart number
function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = count;
  });
}

document.addEventListener('DOMContentLoaded', updateCartBadge);

// Page restored from the back/forward cache: DOMContentLoaded does not run again.
window.addEventListener('pageshow', updateCartBadge);

// The cart changed in another tab or window of the same site.
window.addEventListener('storage', event => {
  if (event.key === CART_KEY || event.key === null) updateCartBadge();
});