

const productsGrid = document.getElementById('featured-products-grid');
async function loadFeaturedProducts() {
  if (!productsGrid) return;
  try {
    const featuredProducts = await CeviaAPI.fetchFeaturedProducts();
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
  } catch (error) {
    console.error('Error loading featured products:', error);
  }
}

loadFeaturedProducts();

/* ---------- Testimonials slider ----------
   The reviews are shown in pages: 2 per page on wide screens (the original
   layout), 1 per page on phones. One dot is created per page, so adding a
   review in index.html needs no change here. The pages move by themselves every
   few seconds, but stop while the mouse or keyboard focus is inside the
   section, and never move by themselves if the user prefers reduced motion. */
(function initTestimonials() {
    const section = document.getElementById('testimonials');
    const track = document.getElementById('testimonials-grid');
    const dotsBox = document.getElementById('testimonial-dots');
    if (!section || !track || !dotsBox) return;

    const slides = Array.from(track.querySelectorAll('.testimonial-card'));
    if (slides.length < 2) return;

    const AUTO_MS = 6000;
    const phoneQuery = window.matchMedia('(max-width: 768px)'); // same breakpoint as the CSS
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let perPage = phoneQuery.matches ? 1 : 2;
    let page = 0;
    let dots = [];
    let timer = null;

    section.classList.add('is-slider');

    slides.forEach((slide, index) => {
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `Review ${index + 1} of ${slides.length}`);
    });

    function pageCount() {
        return Math.ceil(slides.length / perPage);
    }

    function buildDots() {
        dotsBox.replaceChildren();
        dots = Array.from({ length: pageCount() }, (_, index) => {
            const first = index * perPage + 1;
            const last = Math.min(first + perPage - 1, slides.length);
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute(
                'aria-label',
                first === last ? `Show review ${first}` : `Show reviews ${first} to ${last}`
            );
            dot.addEventListener('click', () => {
                show(index);
                restart();
            });
            dotsBox.appendChild(dot);
            return dot;
        });
        dotsBox.hidden = dots.length < 2;
    }

    function show(index) {
        const total = pageCount();
        page = (index + total) % total;
        slides.forEach((slide, i) => {
            slide.hidden = Math.floor(i / perPage) !== page;
        });
        dots.forEach((dot, i) => {
            if (i === page) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function start() {
        if (timer || reduceMotion.matches) return;
        timer = setInterval(() => show(page + 1), AUTO_MS);
    }

    function restart() {
        stop();
        start();
    }

    // Phone <-> wide screen: rebuild the pages and keep the first review in view.
    phoneQuery.addEventListener('change', () => {
        const firstVisible = page * perPage;
        perPage = phoneQuery.matches ? 1 : 2;
        buildDots();
        show(Math.floor(firstVisible / perPage));
    });

    section.addEventListener('mouseenter', stop);
    section.addEventListener('mouseleave', start);
    section.addEventListener('focusin', stop);
    section.addEventListener('focusout', start);
    reduceMotion.addEventListener('change', () => (reduceMotion.matches ? stop() : start()));

    buildDots();
    show(0);
    start();
})();
