function renderProductDetails(product) {
  document.title = `${product.name} | CEVIA Perfume Store`;
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-family').textContent = `${product.category} fragrance`;
  document.getElementById('product-price').textContent = `${product.price.toLocaleString('en-US')} EGP`;
  document.getElementById('product-stock').textContent = product.inStock ? 'In stock' : 'Out of stock';
  document.getElementById('product-description').textContent = product.description;
  document.getElementById('product-size').textContent = product.size;
  document.getElementById('product-gender').textContent = product.gender;

  const photo = new Image(848, 1264);
  photo.alt = `${product.name} perfume bottle`;
  photo.src = product.image;
  document.getElementById('product-media').append(photo);

  const button = document.getElementById('add-to-cart');
  if (product.inStock) {
    const feedback = document.getElementById('cart-feedback');
    button.disabled = false;
    button.addEventListener('click', () => {
      const previousCount = getCartCount();
      addToCart(product.id, 1);
      const count = getCartCount();
      feedback.textContent = count > previousCount
        ? `Added ${product.name} to your cart (${count} total).`
        : 'Your cart could not be saved. Please try again.';
    });
  } else {
    button.textContent = 'Out of stock';
  }

  document.getElementById('product-detail').hidden = false;
}

async function loadProductDetails() {
  const id = new URLSearchParams(location.search).get('id')?.trim();
  const loading = document.getElementById('product-loading');
  loading.hidden = false;

  try {
    const product = await CeviaAPI.fetchProductById(id);
    // The shared client exposes the MongoDB _id as product.id.
    if (typeof product?.id !== 'string') throw new Error('Unexpected product response');
    renderProductDetails(product);
  } catch (error) {
    const heading = document.getElementById('product-error-title');
    if (error.status !== 400 && error.status !== 404) {
      heading.textContent = 'Could not load product details';
      document.getElementById('product-error-message').textContent =
        'Refresh the page to try again.';
    }
    document.title = `${heading.textContent} | CEVIA Perfume Store`;
    document.getElementById('product-missing').hidden = false;
  } finally {
    loading.hidden = true;
  }
}

loadProductDetails();
