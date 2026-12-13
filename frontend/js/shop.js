/* ==========================================================================
   Cevia — Shop page (search + filters)
   Owner: member 4
   Depends on (loaded before this file): products.js, storage.js
   ========================================================================== */
let apiProducts = [];
const searchInput = document.getElementById('shop-search');
const genderSelect = document.getElementById('shop-gender');
const categorySelect = document.getElementById('shop-category');
const sortSelect = document.getElementById('shop-sort');
const grid = document.getElementById('shop-grid');
const emptyBox = document.getElementById('shop-empty');
const countEl = document.getElementById('shop-count');

/* ---------- Helpers ---------- */

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Fill a <select> from a shared list (GENDERS / CATEGORIES), so the values
// are never typed a second time in this file.
function fillSelect(select, values) {
  values.forEach(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = capitalize(value);
    select.appendChild(option);
  });
}

/* ---------- Filtering ---------- */

// The form controls are the single source of truth: we read them every time,
// so the list can never disagree with what the user sees in the fields.
function getFilters() {
  return {
    // trim + lower case + collapse repeated spaces: "  BLEU   de " -> "bleu de"
    query: searchInput.value.trim().toLowerCase().replace(/\s+/g, ' '),
    gender: genderSelect.value,
    category: categorySelect.value
  };
}

// One function applies ALL conditions at once (AND), always starting from the
// full list. Changing one filter therefore can never cancel another one.
function filterProducts() {
  const { query, gender, category } = getFilters();

 return apiProducts.filter(product => {
    const matchesGender = gender === 'all' || product.gender === gender;
    const matchesCategory = category === 'all' || product.category === category;
    const matchesQuery = query === '' || product.name.toLowerCase().includes(query);
    return matchesGender && matchesCategory && matchesQuery;
  });
}

/* ---------- Sorting ---------- */

// Sorting runs AFTER filtering and works on a copy, so the shared `products`
// array (used by other pages) is never reordered.
// "default" keeps the original order of products.js.
function sortProducts(list) {
  const sorted = [...list];

  switch (sortSelect.value) {
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
    case 'name-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name, 'en', { sensitivity: 'base' }));
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    default:
      return sorted;
  }
}

/* ---------- Rendering ---------- */

// Elements are created with createElement + textContent (not innerHTML),
// so a name like "Terre d'Hermes" can never break the markup.
function createCard(product) {
  const item = document.createElement('li');

  const link = document.createElement('a');
  link.className = 'shop-card';
  link.href = `product.html?id=${product.id}`;

  const media = document.createElement('div');
  media.className = 'shop-card-media';

  const img = document.createElement('img');
  img.src = product.image;
  img.alt = ''; // decorative: the name is already inside the link text
  img.width = 848;
  img.height = 1264;
  img.loading = 'lazy';
  media.appendChild(img);

  if (!product.inStock) {
    link.classList.add('is-out-of-stock');
    const badge = document.createElement('span');
    badge.className = 'shop-card-badge';
    badge.textContent = 'Out of stock';
    media.appendChild(badge);
  }

  const info = document.createElement('div');
  info.className = 'shop-card-info';

  const name = document.createElement('h2');
  name.textContent = product.name;

  const meta = document.createElement('p');
  meta.className = 'shop-card-meta';
  meta.textContent = `${product.category} · ${product.size}`;

  const price = document.createElement('p');
  price.className = 'shop-card-price';
  price.textContent = formatPrice(product.price);

  info.append(name, meta, price);
  link.append(media, info);
  item.appendChild(link);
  return item;
}

function updateCount(shown) {
  const total = apiProducts.length;
  if (shown === 0) {
    countEl.textContent = 'No fragrances match your search.';
  } else {
    const word = total === 1 ? 'fragrance' : 'fragrances';
    countEl.textContent = `Showing ${shown} of ${total} ${word}`;
  }
}

function render() {
  const results = sortProducts(filterProducts());

  grid.replaceChildren(...results.map(createCard));
  grid.hidden = results.length === 0;
  emptyBox.hidden = results.length > 0;
  updateCount(results.length);
}

function resetFilters() {
  searchInput.value = '';
  genderSelect.value = 'all';
  categorySelect.value = 'all';
  sortSelect.value = 'default';
   render();
   
  searchInput.focus();
}

/* ---------- Start ---------- */

fillSelect(genderSelect, GENDERS);
fillSelect(categorySelect, CATEGORIES);

searchInput.addEventListener('input', render);
genderSelect.addEventListener('change', render);
categorySelect.addEventListener('change', render);
sortSelect.addEventListener('change', render);

document.getElementById('shop-reset').addEventListener('click', resetFilters);
document.getElementById('shop-empty-reset').addEventListener('click', resetFilters);

// Pressing Enter in the search box must not reload the page.
document.getElementById('shop-form').addEventListener('submit', event => {
  event.preventDefault();
});
async function loadShopProducts() {
  try {
    grid.innerHTML = '<li>Loading products...</li>';

    apiProducts = await CeviaAPI.fetchProducts();

    render();

  } catch (error) {
    console.error('Failed to load products:', error);

    grid.hidden = true;
    emptyBox.hidden = false;
    countEl.textContent = 'Could not load products. Please try again.';
  }
}

loadShopProducts();


/* ---------- TEMP: theme icon ----------
   Copy of the inline script in index.html. Delete this block when the team
   moves that code to a shared file. */
(function syncThemeIcon() {
  const themeButton = document.querySelector('.theme-toggle');
  if (!themeButton) return;

  function updateThemeIcon(theme) {
    themeButton.textContent = theme === 'dark' ? '☀' : '☾';
  }

  updateThemeIcon(getCurrentTheme());
  document.addEventListener('themechange', event => {
    updateThemeIcon(event.detail.theme);
  });
})();
