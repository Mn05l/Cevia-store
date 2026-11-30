/* ==========================================================================
   Cevia — Cart & LocalStorage Helpers
   Owner: member 1
   Cart shape: [{ id: 3, qty: 2 }]  (details come from products.js)
   Header badge: <span data-cart-count>0</span>  (updates automatically)
   ========================================================================== */

const CART_KEY = 'cevia_cart';

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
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

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const id = Number(productId);
  const amount = Math.floor(Number(qty));

  if (!Number.isFinite(id) || !Number.isFinite(amount) || amount <= 0) return cart;

  const existingItem = cart.find(item => item.id === id);
  if (existingItem) {
    existingItem.qty += amount;
  } else {
    cart.push({ id, qty: amount });
  }

  saveCart(cart);
  return cart;
}

function updateCartQty(productId, qty) {
  let cart = getCart();
  const id = Number(productId);
  const newQty = Math.floor(Number(qty));

  if (!Number.isFinite(id) || !Number.isFinite(newQty)) return cart;

  if (newQty <= 0) {
    cart = cart.filter(item => item.id !== id);
  } else {
    const item = cart.find(item => item.id === id);
    if (item) item.qty = newQty;
  }

  saveCart(cart);
  return cart;
}

function removeFromCart(productId) {
  const id = Number(productId);
  const cart = getCart().filter(item => item.id !== id);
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

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = count;
  });
}

document.addEventListener('DOMContentLoaded', updateCartBadge);