
const featuredProducts = getFeaturedProducts();

const productsGrid = document.getElementById('featured-products-grid');

productsGrid.innerHTML = featuredProducts.map(product => `
    <a href="product.html?id=${product.id}" class="product-card">

        <div class="product-image">
            <img src="${product.image}" alt="${product.name}">
        </div>

        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="product-category">${product.category}</p>
            <p class="product-price">${formatPrice(product.price)}</p>
        </div>

    </a>
`).join('');
