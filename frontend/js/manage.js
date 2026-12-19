/* ==========================================================================
   Cevia — Manage products page (Phase 2, member 7)
   Add / edit / delete products through the API:
     GET /api/products   POST /api/products
     PUT /api/products/:id   DELETE /api/products/:id
   The database id (_id) is a String: never convert it with Number().
   Depends on: api.js (CeviaAPI: fetchProducts, createProduct, updateProduct,
   deleteProduct) and utils.js (GENDERS, CATEGORIES, formatPrice)
   ========================================================================== */
(function () {
'use strict';


const form = document.getElementById('manage-form');
const formTitle = document.getElementById('manage-form-title');
const submitBtn = document.getElementById('manage-submit');
const cancelBtn = document.getElementById('manage-cancel');
const messageBox = document.getElementById('manage-message');
const listEl = document.getElementById('manage-list');
const statusEl = document.getElementById('manage-status');
const totalEl = document.getElementById('manage-total');
const genderField = document.getElementById('f-gender');
const categoryField = document.getElementById('f-category');
const imageOptions = document.getElementById('image-options');

let items = [];          // products currently shown
let editingId = null;    // _id of the product being edited, or null (= add mode)
let saving = false;

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

/* ---------- API helper ---------- */

// All requests go through the shared client in api.js (member 3).
// A network failure (server stopped) becomes a readable message.
async function callApi(request) {
  try {
    return await request();
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Cannot reach the server. Start it and open the store from http://localhost:5000.');
    }
    throw error;
  }
}

/* ---------- Messages ---------- */

function showMessage(text, isError) {
  messageBox.hidden = !text;
  messageBox.textContent = text || '';
  messageBox.classList.toggle('is-error', Boolean(isError));
}

function setFieldError(name, text) {
  const el = form.querySelector(`[data-error-for="${name}"]`);
  const input = form.elements[name];
  if (el) { el.hidden = !text; el.textContent = text || ''; }
  if (input) {
    input.classList.toggle('is-invalid', Boolean(text));
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
}

/* ---------- Form ---------- */

function fillSelect(select, values, placeholder) {
  const first = document.createElement('option');
  first.value = '';
  first.textContent = placeholder;
  select.appendChild(first);
  values.forEach(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = capitalize(value);
    select.appendChild(option);
  });
}

// read form values
// Same rules as the Product model on the server; the server still re-checks.
function readForm() {
  const f = form.elements;
  return {
    name: f.name.value.trim(),
    gender: f.gender.value,
    category: f.category.value,
    size: f.size.value.trim(),
    price: f.price.value.trim() === '' ? NaN : Number(f.price.value),
    image: f.image.value.trim(),
    description: f.description.value.trim(),
    featured: f.featured.checked,
    inStock: f.inStock.checked
  };
}

// check form
function validate(data) {
  const errors = {};
  if (!data.name) errors.name = 'Name is required.';
  if (!data.gender) errors.gender = 'Choose a gender.';
  if (!data.category) errors.category = 'Choose a fragrance family.';
  if (!data.size) errors.size = 'Size is required.';
  if (Number.isNaN(data.price)) errors.price = 'Enter a price.';
  else if (data.price < 0) errors.price = 'Price cannot be negative.';
  if (!data.image) errors.image = 'Image path is required.';
  return errors;
}

function clearErrors() {
  ['name', 'gender', 'category', 'size', 'price', 'image'].forEach(name => setFieldError(name, ''));
}

// add mode
function setAddMode() {
  editingId = null;
  form.reset();
  form.elements.inStock.checked = true;
  clearErrors();
  formTitle.textContent = 'Add a product';
  submitBtn.textContent = 'Add product';
  cancelBtn.hidden = true;
  form.classList.remove('is-editing');
  renderList();
}

// edit mode
function setEditMode(product) {
  editingId = product._id || product.id;
  clearErrors();
  showMessage('');
  const f = form.elements;
  f.name.value = product.name || '';
  f.gender.value = product.gender || '';
  f.category.value = product.category || '';
  f.size.value = product.size || '';
  f.price.value = product.price ?? '';
  f.image.value = product.image || '';
  f.description.value = product.description || '';
  f.featured.checked = Boolean(product.featured);
  f.inStock.checked = product.inStock !== false;
  formTitle.textContent = `Edit: ${product.name}`;
  submitBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  form.classList.add('is-editing');
  renderList();
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  f.name.focus({ preventScroll: true });
}

// save (add or edit)
async function handleSubmit(event) {
  event.preventDefault();
  if (saving) return;
  showMessage('');

  const data = readForm();
  const errors = validate(data);
  clearErrors();
  Object.entries(errors).forEach(([name, text]) => setFieldError(name, text));
  if (Object.keys(errors).length > 0) {
    form.querySelector('.is-invalid').focus();
    return;
  }

  saving = true;
  submitBtn.disabled = true;
  const wasEditing = editingId !== null;
  try {
    const saved = wasEditing
      ? await callApi(() => CeviaAPI.updateProduct(editingId, data))
      : await callApi(() => CeviaAPI.createProduct(data));
    await loadProducts();
    setAddMode();
    showMessage(wasEditing ? `Saved changes to "${saved.name}".` : `Added "${saved.name}".`, false);
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    saving = false;
    submitBtn.disabled = false;
  }
}

/* ---------- List ---------- */

// list item
function createItem(product) {
  const li = document.createElement('li');
  li.className = 'manage-item';
  if ((product._id || product.id) === editingId) li.classList.add('is-editing');

  const img = document.createElement('img');
  img.className = 'manage-thumb';
  img.src = product.image;
  img.alt = '';
  img.loading = 'lazy';

  const text = document.createElement('div');
  const name = document.createElement('h3');
  name.textContent = product.name;
  const meta = document.createElement('p');
  meta.textContent = `${capitalize(String(product.gender))} · ${capitalize(String(product.category))} · ${product.size}`;
  const price = document.createElement('p');
  price.className = 'manage-price';
  price.textContent = formatPrice(product.price);
  const flags = document.createElement('p');
  flags.className = 'manage-flags';
  flags.textContent = [product.featured ? 'Featured' : '', product.inStock === false ? 'Out of stock' : 'In stock']
    .filter(Boolean).join(' · ');
  text.append(name, meta, price, flags);

  const actions = document.createElement('div');
  actions.className = 'manage-item-actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'btn btn-outline';
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', `Edit ${product.name}`);
  edit.addEventListener('click', () => setEditMode(product));
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn btn-danger';
  del.textContent = 'Delete';
  del.setAttribute('aria-label', `Delete ${product.name}`);
  del.addEventListener('click', () => deleteProduct(product, del));
  actions.append(edit, del);

  li.append(img, text, actions);
  return li;
}

function renderList() {
  listEl.replaceChildren(...items.map(createItem));
  totalEl.textContent = items.length ? `(${items.length})` : '';
}

// delete product
async function deleteProduct(product, button) {
  if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
  button.disabled = true;
  try {
    await callApi(() => CeviaAPI.deleteProduct(product._id || product.id));
    if (editingId === (product._id || product.id)) setAddMode();
    await loadProducts();
    showMessage(`Deleted "${product.name}".`, false);
  } catch (error) {
    button.disabled = false;
    showMessage(error.message, true);
    // The product may already be gone (404): refresh the list so it matches the database.
    loadProducts().catch(() => {});
  }
}

function showListStatus(text, isError) {
  statusEl.hidden = false;
  statusEl.classList.toggle('is-error', Boolean(isError));
  const p = document.createElement('p');
  p.textContent = text;
  statusEl.replaceChildren(p);
  if (isError) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => loadProducts().catch(() => {}));
    statusEl.appendChild(retry);
  }
}

// load products
async function loadProducts() {
  listEl.setAttribute('aria-busy', 'true');
  if (items.length === 0) showListStatus('Loading products…', false);
  try {
    const data = await callApi(() => CeviaAPI.fetchProducts());
    if (!Array.isArray(data)) throw new Error('Unexpected response from the server.');
    items = data;
    statusEl.hidden = true;
    renderList();
    if (items.length === 0) showListStatus('No products yet. Add the first one with the form.', false);
    refreshImageSuggestions();
  } catch (error) {
    items = [];
    renderList();
    showListStatus(error.message, true);
    throw error;
  } finally {
    listEl.removeAttribute('aria-busy');
  }
}

// Suggest the image paths already used by existing products.
function refreshImageSuggestions() {
  const paths = [...new Set(items.map(p => p.image).filter(Boolean))].sort();
  imageOptions.replaceChildren(...paths.map(path => {
    const option = document.createElement('option');
    option.value = path;
    return option;
  }));
}

/* ---------- Start ---------- */

fillSelect(genderField, GENDERS, 'Choose…');
fillSelect(categoryField, CATEGORIES, 'Choose…');
form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', () => { setAddMode(); showMessage(''); });
loadProducts().catch(() => {});

/* Theme icon */
(function syncThemeIcon() {
  const themeButton = document.querySelector('.theme-toggle');
  if (!themeButton) return;
  const update = theme => { themeButton.textContent = theme === 'dark' ? '☀' : '☾'; };
  update(getCurrentTheme());
  document.addEventListener('themechange', event => update(event.detail.theme));
})();

})();