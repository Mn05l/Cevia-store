(function () {
  const SHIPPING_FEE = 150;
  const FREE_SHIPPING_THRESHOLD = 10000;
  const MAX_ITEM_QTY = 99;

  function resolveCartItems() {
    const rawCart = getCart();
    const items = [];
    const removedNames = [];

    rawCart.forEach((entry) => {
      const product = getProductById(entry.id);
      const qty = Math.floor(Number(entry.qty));

      if (!product || !Number.isFinite(qty) || qty <= 0) {
        removeFromCart(entry.id);
        return;
      }

      if (!product.inStock) {
        removeFromCart(product.id);
        removedNames.push(product.name);
        return;
      }

      const clampedQty = Math.min(qty, MAX_ITEM_QTY);
      if (clampedQty !== qty) {
        updateCartQty(product.id, clampedQty);
      }

      items.push({ product, qty: clampedQty });
    });

    return { items, removedNames };
  }

  function calculateTotals(items) {
    let itemCount = 0;
    let subtotal = 0;

    items.forEach(({ product, qty }) => {
      itemCount += qty;
      subtotal += product.price * qty;
    });

    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    return {
      itemCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
      remainingForFreeShipping
    };
  }

  function buildCartItemRow({ product, qty }) {
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.dataset.productId = String(product.id);

    const thumbLink = document.createElement('a');
    thumbLink.className = 'cart-item-thumb';
    thumbLink.href = `product.html?id=${product.id}`;

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = `${product.name} perfume bottle`;
    img.width = 848;
    img.height = 1264;
    thumbLink.append(img);

    const details = document.createElement('div');
    details.className = 'cart-item-details';

    const nameLink = document.createElement('a');
    nameLink.className = 'cart-item-name';
    nameLink.href = `product.html?id=${product.id}`;
    nameLink.textContent = product.name;

    const meta = document.createElement('p');
    meta.className = 'cart-item-meta';
    meta.textContent = `${product.size} · ${product.gender} · ${product.category}`;

    const unitPrice = document.createElement('p');
    unitPrice.className = 'cart-item-unit';
    unitPrice.textContent = `${formatPrice(product.price)} each`;

    details.append(nameLink, meta, unitPrice);

    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';

    const lineTotal = document.createElement('p');
    lineTotal.className = 'cart-item-total';
    lineTotal.textContent = formatPrice(product.price * qty);

    const stepper = document.createElement('div');
    stepper.className = 'qty-control';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'qty-btn';
    decBtn.dataset.action = 'decrease';
    decBtn.textContent = '−';
    decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);

    const qtySpan = document.createElement('span');
    qtySpan.className = 'qty-value';
    qtySpan.textContent = String(qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.dataset.action = 'increase';
    incBtn.textContent = '+';
    incBtn.disabled = qty >= MAX_ITEM_QTY;
    incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);

    stepper.append(decBtn, qtySpan, incBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'cart-remove-btn';
    removeBtn.dataset.action = 'remove';
    removeBtn.textContent = 'Remove';
    removeBtn.setAttribute('aria-label', `Remove ${product.name} from cart`);

    controls.append(lineTotal, stepper, removeBtn);
    li.append(thumbLink, details, controls);
    return li;
  }

  function showNotice(el, message) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  function initCartPage() {
    const contentEl = document.getElementById('cart-content');
    const emptyEl = document.getElementById('cart-empty');
    const listEl = document.getElementById('cart-items');
    const subtitleEl = document.getElementById('cart-subtitle');
    const noticeEl = document.getElementById('cart-notice');
    const subtotalEl = document.getElementById('summary-subtotal');
    const shippingEl = document.getElementById('summary-shipping');
    const totalEl = document.getElementById('summary-total');
    const shippingNoteEl = document.getElementById('summary-shipping-note');
    const clearBtn = document.getElementById('clear-cart-btn');

    if (!contentEl || !listEl) return;

    function render(customNotice) {
      const { items, removedNames } = resolveCartItems();
      const totals = calculateTotals(items);

      if (removedNames.length > 0) {
        showNotice(
          noticeEl,
          `Removed out-of-stock item${removedNames.length > 1 ? 's' : ''}: ${removedNames.join(', ')}.`
        );
      } else if (customNotice !== undefined) {
        showNotice(noticeEl, customNotice);
      }

      if (items.length === 0) {
        subtitleEl.textContent = '0 items in your cart';
        contentEl.hidden = true;
        emptyEl.hidden = false;
        listEl.replaceChildren();
        return;
      }

      subtitleEl.textContent = `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'} in your cart`;
      emptyEl.hidden = true;
      contentEl.hidden = false;

      const fragment = document.createDocumentFragment();
      items.forEach((item) => fragment.append(buildCartItemRow(item)));
      listEl.replaceChildren(fragment);

      subtotalEl.textContent = formatPrice(totals.subtotal);
      shippingEl.textContent = totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping);
      totalEl.textContent = formatPrice(totals.total);
      shippingNoteEl.textContent = totals.shipping === 0
        ? 'Your order qualifies for free shipping across Egypt.'
        : `Add ${formatPrice(totals.remainingForFreeShipping)} more to unlock free shipping.`;
    }

    listEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;

      const row = btn.closest('.cart-item');
      if (!row) return;

      const productId = Number(row.dataset.productId);
      const currentEntry = getCart().find((item) => item.id === productId);
      if (!currentEntry) {
        render('');
        return;
      }

      const action = btn.dataset.action;
      if (action === 'increase') {
        updateCartQty(productId, Math.min(currentEntry.qty + 1, MAX_ITEM_QTY));
        render('');
      } else if (action === 'decrease') {
        updateCartQty(productId, currentEntry.qty - 1);
        render('');
      } else if (action === 'remove') {
        const product = getProductById(productId);
        removeFromCart(productId);
        render(product ? `Removed ${product.name} from your cart.` : '');
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearCart();
        render('Your cart has been cleared.');
      });
    }

    render();
  }

  initCartPage();
})();
