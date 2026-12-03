function showProduct() {
  const id = new URLSearchParams(location.search).get('id');
  const product = getProductById(id);

  if (!product) {
    document.getElementById('product-empty').hidden = false;
    document.title = 'Product not found | CEVIA Perfume Store';
    return;
  }

  document.title = `${product.name} | CEVIA Perfume Store`;

  const image = document.getElementById('product-image');
  image.src = product.image;
  image.alt = product.name;

  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-description').textContent = product.description;
  document.getElementById('product-category').textContent = product.category;
  document.getElementById('product-gender').textContent = product.gender;
  document.getElementById('product-size').textContent = product.size;
  document.getElementById('product-price').textContent = formatPrice(product.price);
  document.getElementById('product-availability').textContent = product.inStock
    ? 'In stock'
    : 'Out of stock';

  const addButton = document.getElementById('product-add');
  addButton.disabled = !product.inStock;

  if (product.inStock) {
    const feedback = document.getElementById('product-feedback');
    addButton.addEventListener('click', () => {
      const previousCount = getCartCount();
      addToCart(product.id, 1);
      const count = getCartCount();
      feedback.textContent = count > previousCount
        ? `Added to cart. Cart items: ${count}.`
        : 'Could not add this fragrance to your cart. Please try again.';
    });
  }

  document.getElementById('product-detail').hidden = false;
}

const productThemeButton = document.querySelector('.theme-toggle');

function updateProductThemeIcon(theme) {
  productThemeButton.textContent = theme === 'dark' ? '☀' : '☾';
}

productThemeButton.addEventListener('click', toggleTheme);
document.addEventListener('themechange', event => updateProductThemeIcon(event.detail.theme));
updateProductThemeIcon(getCurrentTheme());

showProduct();
