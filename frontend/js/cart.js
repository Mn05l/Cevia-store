(function () {
  const SHIPPING_FEE = 150;
  const FREE_SHIPPING_THRESHOLD = 10000;
  const MAX_ITEM_QTY = 99;
  const ORDERS_KEY = 'cevia_orders';
  const SESSION_KEY = 'cevia_user';

  let availableProducts = [];

  function resolveCartItems() {
    const rawCart = getCart();
    const items = [];
    const removedNames = [];

    rawCart.forEach((entry) => {
      const product = availableProducts.find(
        (item) => String(item.id) === String(entry.id)
      );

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

    const shipping =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_FEE;

    const remainingForFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - subtotal
    );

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
    decBtn.setAttribute(
      'aria-label',
      `Decrease quantity of ${product.name}`
    );

    const qtySpan = document.createElement('span');
    qtySpan.className = 'qty-value';
    qtySpan.textContent = String(qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'qty-btn';
    incBtn.dataset.action = 'increase';
    incBtn.textContent = '+';
    incBtn.disabled = qty >= MAX_ITEM_QTY;
    incBtn.setAttribute(
      'aria-label',
      `Increase quantity of ${product.name}`
    );

    stepper.append(decBtn, qtySpan, incBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'cart-remove-btn';
    removeBtn.dataset.action = 'remove';
    removeBtn.textContent = 'Remove';
    removeBtn.setAttribute(
      'aria-label',
      `Remove ${product.name} from cart`
    );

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

      subtitleEl.textContent =
        `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'} in your cart`;

      emptyEl.hidden = true;
      contentEl.hidden = false;

      const fragment = document.createDocumentFragment();

      items.forEach((item) => {
        fragment.append(buildCartItemRow(item));
      });

      listEl.replaceChildren(fragment);

      subtotalEl.textContent = formatPrice(totals.subtotal);

      shippingEl.textContent =
        totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping);

      totalEl.textContent = formatPrice(totals.total);

      shippingNoteEl.textContent =
        totals.shipping === 0
          ? 'Your order qualifies for free shipping across Egypt.'
          : `Add ${formatPrice(totals.remainingForFreeShipping)} more to unlock free shipping.`;
    }

    listEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;

      const row = btn.closest('.cart-item');
      if (!row) return;

      const productId = String(row.dataset.productId);

      const currentEntry = getCart().find(
        (item) => String(item.id) === productId
      );

      if (!currentEntry) {
        render('');
        return;
      }

      const product = availableProducts.find(
        (item) => String(item.id) === productId
      );

      const action = btn.dataset.action;

      if (action === 'increase') {
        updateCartQty(
          productId,
          Math.min(Number(currentEntry.qty) + 1, MAX_ITEM_QTY)
        );

        render('');

      } else if (action === 'decrease') {
        updateCartQty(productId, Number(currentEntry.qty) - 1);

        render(
          Number(currentEntry.qty) === 1 && product
            ? `Removed ${product.name} from your cart.`
            : ''
        );

      } else if (action === 'remove') {
        removeFromCart(productId);

        render(
          product
            ? `Removed ${product.name} from your cart.`
            : ''
        );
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

  function buildCheckoutItemRow({ product, qty }) {
    const li = document.createElement('li');
    li.className = 'checkout-item';

    const img = document.createElement('img');
    img.className = 'checkout-item-thumb';
    img.src = product.image;
    img.alt = `${product.name} perfume bottle`;
    img.width = 848;
    img.height = 1264;

    const info = document.createElement('div');
    info.className = 'checkout-item-info';

    const name = document.createElement('p');
    name.className = 'checkout-item-name';
    name.textContent = product.name;

    const meta = document.createElement('p');
    meta.className = 'checkout-item-meta';
    meta.textContent = `${product.size} × ${qty}`;

    info.append(name, meta);

    const price = document.createElement('p');
    price.className = 'checkout-item-price';
    price.textContent = formatPrice(product.price * qty);

    li.append(img, info, price);

    return li;
  }

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;

    const hasError = Boolean(message);

    input.classList.toggle('is-invalid', hasError);
    input.setAttribute('aria-invalid', hasError ? 'true' : 'false');

    errorEl.textContent = message || '';
  }

  function generateOrderRef() {
    const year = new Date().getFullYear();
    const stamp = String(Date.now()).slice(-4);
    const rand = String(Math.floor(1000 + Math.random() * 9000));

    return `CEV-${year}-${stamp}${rand.slice(0, 2)}`;
  }

  function saveOrder(order) {
    try {
      const existing = JSON.parse(localStorage.getItem(ORDERS_KEY));
      const orders = Array.isArray(existing) ? existing : [];

      orders.unshift(order);

      localStorage.setItem(
        ORDERS_KEY,
        JSON.stringify(orders.slice(0, 20))
      );
    } catch (error) {}
  }

  function getSignedInUser() {
    const stores = [localStorage, sessionStorage];

    for (const store of stores) {
      try {
        const raw = store.getItem(SESSION_KEY);
        if (!raw) continue;

        const user = JSON.parse(raw);

        if (user && typeof user === 'object') {
          return user;
        }
      } catch (error) {}
    }

    return null;
  }

  function isValidExpiry(value) {
    const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());

    if (!match) return false;

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);

    if (month < 1 || month > 12) return false;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    return (
      year > currentYear ||
      (year === currentYear && month >= currentMonth)
    );
  }

  function initCheckoutPage() {
    const contentEl = document.getElementById('checkout-content');
    const emptyEl = document.getElementById('checkout-empty');
    const confirmationEl = document.getElementById('checkout-confirmation');
    const form = document.getElementById('checkout-form');
    const listEl = document.getElementById('checkout-items');
    const noticeEl = document.getElementById('checkout-notice');
    const headingEl = document.getElementById('checkout-heading');
    const backLink = document.getElementById('checkout-back-link');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const shippingEl = document.getElementById('checkout-shipping');
    const totalEl = document.getElementById('checkout-total');
    const cardFieldsEl = document.getElementById('card-fields');
    const formErrorEl = document.getElementById('checkout-form-error');

    if (!contentEl || !form || !listEl) return;

    const fields = {
      name: {
        input: document.getElementById('checkout-name'),
        error: document.getElementById('checkout-name-error')
      },
      email: {
        input: document.getElementById('checkout-email'),
        error: document.getElementById('checkout-email-error')
      },
      phone: {
        input: document.getElementById('checkout-phone'),
        error: document.getElementById('checkout-phone-error')
      },
      address: {
        input: document.getElementById('checkout-address'),
        error: document.getElementById('checkout-address-error')
      },
      city: {
        input: document.getElementById('checkout-city'),
        error: document.getElementById('checkout-city-error')
      },
      postal: {
        input: document.getElementById('checkout-postal'),
        error: document.getElementById('checkout-postal-error')
      },
      cardNumber: {
        input: document.getElementById('card-number'),
        error: document.getElementById('card-number-error')
      },
      cardExpiry: {
        input: document.getElementById('card-expiry'),
        error: document.getElementById('card-expiry-error')
      },
      cardCvv: {
        input: document.getElementById('card-cvv'),
        error: document.getElementById('card-cvv-error')
      }
    };

    const user = getSignedInUser();

    if (user) {
      if (user.name && !fields.name.input.value) {
        fields.name.input.value = user.name;
      }

      if (user.email && !fields.email.input.value) {
        fields.email.input.value = user.email;
      }
    }

    function getSelectedPayment() {
      const checked = form.querySelector(
        'input[name="paymentMethod"]:checked'
      );

      return checked ? checked.value : 'cod';
    }

    function syncPaymentFields() {
      const isCard = getSelectedPayment() === 'card';

      cardFieldsEl.hidden = !isCard;

      if (!isCard) {
        setFieldError(fields.cardNumber.input, fields.cardNumber.error, '');
        setFieldError(fields.cardExpiry.input, fields.cardExpiry.error, '');
        setFieldError(fields.cardCvv.input, fields.cardCvv.error, '');
      }
    }

    form.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', syncPaymentFields);
    });

    Object.values(fields).forEach(({ input, error }) => {
      if (!input) return;

      const clear = () => {
        setFieldError(input, error, '');

        if (formErrorEl) {
          formErrorEl.textContent = '';
        }
      };

      input.addEventListener('input', clear);
      input.addEventListener('change', clear);
    });

    function renderSummary() {
      const { items, removedNames } = resolveCartItems();
      const totals = calculateTotals(items);

      if (removedNames.length > 0) {
        showNotice(
          noticeEl,
          `Removed out-of-stock item${removedNames.length > 1 ? 's' : ''} before checkout: ${removedNames.join(', ')}.`
        );
      }

      if (items.length === 0) {
        if (headingEl) headingEl.hidden = true;

        contentEl.hidden = true;
        emptyEl.hidden = false;

        listEl.replaceChildren();

        return null;
      }

      if (headingEl) headingEl.hidden = false;

      emptyEl.hidden = true;
      contentEl.hidden = false;

      const fragment = document.createDocumentFragment();

      items.forEach((item) => {
        fragment.append(buildCheckoutItemRow(item));
      });

      listEl.replaceChildren(fragment);

      subtotalEl.textContent = formatPrice(totals.subtotal);

      shippingEl.textContent =
        totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping);

      totalEl.textContent = formatPrice(totals.total);

      return { items, totals };
    }

    function validateForm() {
      let firstInvalid = null;

      function fail(field, message) {
        setFieldError(field.input, field.error, message);

        if (!firstInvalid) {
          firstInvalid = field.input;
        }
      }

      const nameVal = fields.name.input.value.trim();

      if (nameVal.length < 2) {
        fail(fields.name, 'Enter your full name (at least 2 characters).');
      }

      const emailVal = fields.email.input.value.trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        fail(fields.email, 'Enter a valid email address.');
      }

      const phoneDigits = fields.phone.input.value.replace(/\D/g, '');

      if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        fail(fields.phone, 'Enter a valid phone number (10 to 15 digits).');
      }

      const addressVal = fields.address.input.value.trim();

      if (addressVal.length < 5) {
        fail(fields.address, 'Enter a complete street address.');
      }

      const cityVal = fields.city.input.value.trim();

      if (!cityVal) {
        fail(fields.city, 'Select your governorate or city.');
      }

      const postalVal = fields.postal.input.value.trim();

      if (postalVal && !/^\d{5}$/.test(postalVal)) {
        fail(fields.postal, 'Postal code should be 5 digits.');
      }

      if (getSelectedPayment() === 'card') {
        const cardDigits = fields.cardNumber.input.value.replace(/\D/g, '');

        if (cardDigits.length !== 16) {
          fail(fields.cardNumber, 'Enter a 16-digit card number.');
        }

        if (!isValidExpiry(fields.cardExpiry.input.value)) {
          fail(fields.cardExpiry, 'Enter a valid future expiry (MM/YY).');
        }

        const cvvDigits = fields.cardCvv.input.value.trim();

        if (!/^\d{3,4}$/.test(cvvDigits)) {
          fail(fields.cardCvv, 'Enter a 3 or 4 digit security code.');
        }
      }

      return firstInvalid;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (formErrorEl) {
        formErrorEl.textContent = '';
      }

      const snapshot = renderSummary();

      if (!snapshot) return;

      const firstInvalid = validateForm();

      if (firstInvalid) {
        if (formErrorEl) {
          formErrorEl.textContent =
            'Please review the highlighted fields before placing your order.';
        }

        firstInvalid.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalButtonText = submitBtn.textContent;

      try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        const databaseProducts = await CeviaAPI.fetchProducts();

        const orderItems = snapshot.items.map(({ product, qty }) => {
          const dbProduct = databaseProducts.find(
            (item) => String(item.id) === String(product.id)
          );

          if (!dbProduct) {
            throw new Error(
              `Product not found in database: ${product.name}`
            );
          }

          if (!dbProduct.inStock) {
            throw new Error(
              `${product.name} is currently out of stock.`
            );
          }

          return {
            product: dbProduct.id,
            qty
          };
        });

        const orderData = {
          ref: generateOrderRef(),

          customer: {
            name: fields.name.input.value.trim(),
            email: fields.email.input.value.trim(),
            phone: fields.phone.input.value.trim()
          },

          shipping: {
            address: fields.address.input.value.trim(),
            city: fields.city.input.value.trim(),
            postalCode: fields.postal.input.value.trim(),
            notes: document.getElementById('checkout-notes').value.trim()
          },

          paymentMethod: getSelectedPayment(),
          items: orderItems
        };

        const savedOrder = await CeviaAPI.createOrder(orderData);

        saveOrder(savedOrder);
        clearCart();

        document.getElementById('confirmation-message').textContent =
          `Thanks, ${savedOrder.customer.name}. We recorded your order details and will send updates to ${savedOrder.customer.email}.`;

        document.getElementById('confirmation-ref').textContent =
          savedOrder.ref;

        document.getElementById('confirmation-address').textContent =
          `${savedOrder.shipping.address}, ${savedOrder.shipping.city}${savedOrder.shipping.postalCode ? ` ${savedOrder.shipping.postalCode}` : ''}`;

        document.getElementById('confirmation-payment').textContent =
          savedOrder.paymentMethod === 'card'
            ? 'Card'
            : 'Cash on Delivery';

        document.getElementById('confirmation-total').textContent =
          formatPrice(savedOrder.totals.total);

        const confirmList = document.getElementById('confirmation-items');
        const confirmFrag = document.createDocumentFragment();

        snapshot.items.forEach((item) => {
          confirmFrag.append(buildCheckoutItemRow(item));
        });

        confirmList.replaceChildren(confirmFrag);

        showNotice(noticeEl, '');

        if (headingEl) headingEl.hidden = true;
        if (backLink) backLink.hidden = true;

        contentEl.hidden = true;
        emptyEl.hidden = true;
        confirmationEl.hidden = false;

        confirmationEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

      } catch (error) {
        console.error('Checkout error:', error);

        if (formErrorEl) {
          formErrorEl.textContent =
            error.message || 'Could not place your order. Please try again.';
        }

      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalButtonText;
      }
    });

    syncPaymentFields();
    renderSummary();
  }

  async function initializeCartAndCheckout() {
    try {
      availableProducts = await CeviaAPI.fetchProducts();

      initCartPage();
      initCheckoutPage();

    } catch (error) {
      console.error('Could not load products:', error);

      showNotice(
        document.getElementById('cart-notice'),
        'Could not load products. Please check your connection and try again.'
      );

      showNotice(
        document.getElementById('checkout-notice'),
        'Could not load products. Please check your connection and try again.'
      );
    }
  }

  initializeCartAndCheckout();
})();