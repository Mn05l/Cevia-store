/* ==========================================================================
   Cevia — Shared constants and helpers
   No product data lives here: all products come from the API (js/api.js).
   ========================================================================== */

const CURRENCY = 'EGP';

// Must match the allowed values of the Product model on the server.
const GENDERS = ['men', 'women', 'unisex'];
const CATEGORIES = ['floral', 'woody', 'oriental', 'fresh', 'citrus', 'musky'];

// format price
function formatPrice(price) {
  return `${price.toLocaleString('en-US')} ${CURRENCY}`;
}