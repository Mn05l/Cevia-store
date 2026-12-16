# Cevia — Online Perfume Store

Cevia is an online perfume store for men's, women's and unisex fragrances: shop with search and filters, product details, cart and checkout, login/register, information pages, and a **Manage Products** page for the store owner.

- **Phase 1** is the front end (HTML/CSS/JS, Light and Dark themes). The landing page recreates the *Premium Stays* Website Template Figma design; all other pages are our own design.
- **Phase 2** connects it to a Node.js + Express + MongoDB backend, so all data comes from the API and stays saved after the server restarts.

Web Programming course — Faculty of Computers and Data Science, Alexandria University, Fall 2026.

## Team

| # | Full name | Student ID | Phase 1 — Front end | Phase 2 — Back end and API connection |
|---|---|---|---|---|
| 1 | Manahil Mohamed Ahmed Elhadi | 2401247840 | Design tokens, theme (light/dark), cart helpers (`storage.js`), product data and images | Repo structure, backend setup, MongoDB connection, Mongoose models, `data.js` and `seed.js` |
| 2 | Hajar Rizk Hashem Rizk | 2401245176 | Landing page: header and hero | Cart and checkout connected to the API (checkout form creates orders through `POST /api/orders`) |
| 3 | Malak Hany Ahmed Obeid | 2401249062 | Landing page: product cards, banners and footer (`home.js`) | Landing page cards and shop page connected to the API |
| 4 | Mohamed Ayman Ali Turkeya | 2401248869 | Shop page, search and filters | Manage Products page (add / edit / delete) connected to the API, final README |
| 5 | Mohamed Ahmed Mohamed Ibrahim | 2401243613 | Product details page | Product details loaded by id, not-found page, add to cart with the MongoDB id |
| 6 | Karam Mohamed Karamallah Elhaj Mohamed | 2401248066 | Cart and checkout pages | Products API routes (GET / POST / PUT / DELETE, filters, 400 / 404 errors) |
| 7 | Waddah Ali Mostafa Hamad | 2401243012 | Login, register, about, terms and privacy pages | Orders API routes, CORS, `frontend/js/api.js`, merging PRs |

## Tech stack
- **Frontend:** HTML, CSS, vanilla JavaScript (`fetch`), no frameworks
- **Backend:** Node.js, Express 5, Mongoose 9, cors, dotenv, nodemon (dev)
- **Database:** MongoDB (MongoDB Atlas or a local MongoDB)

## How to run
1. Install [Node.js](https://nodejs.org/) v18+ and have a MongoDB database (a local MongoDB, or your own Atlas cluster).
2. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Create `backend/.env` from the template and set the variables (never commit `.env`):
   ```bash
   cp .env.example .env        # Windows PowerShell: copy .env.example .env
   ```
   | Variable | Meaning | Example |
   |---|---|---|
   | `PORT` | Server port | `5000` |
   | `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/cevia_store` |
   | `CORS_ORIGINS` | _(optional)_ comma-separated extra allowed origins; `localhost` is always allowed | `https://example.com` |
4. Fill the database with the 18 sample perfumes (**this deletes the existing products first**). This step is required on a new database:
   ```bash
   npm run seed
   ```
5. Start the server:
   ```bash
   npm run dev        # or: npm start
   ```
6. Open **http://localhost:5000** (the backend serves the frontend). Health check: http://localhost:5000/api/health

> Always open the site from `http://localhost:5000`. If you open a page from Live Server instead, `frontend/js/api.js` falls back to `http://localhost:5000/api`, so the backend must still be running.

> **Troubleshooting:** if the server fails with `querySrv ECONNREFUSED` when using MongoDB Atlas, Node.js cannot resolve the Atlas DNS record on your network. Use a local MongoDB (`mongodb://127.0.0.1:27017/cevia_store`) or change your DNS to `8.8.8.8` / `1.1.1.1`.

## Pages

| Page | File |
|---|---|
| Landing page | `index.html` |
| Shop (search and filters) | `shop.html` |
| Product details | `product.html?id=<id>` |
| Cart | `cart.html` |
| Checkout | `checkout.html` |
| Manage Products (add / edit / delete) — store-owner page, hidden from the site navigation | `manage.html` |
| Login | `login.html` |
| Register | `register.html` |
| About us | `about.html` |
| Terms | `terms.html` |
| Privacy policy | `privacy.html` |

**About the Manage Products page:** it is meant for the store owner, so it is **not linked** from the header, footer or any other page. Open it directly at **http://localhost:5000/manage.html**. This only keeps it out of the way of normal visitors; there is no login or access control on it (or on the product `POST` / `PUT` / `DELETE` routes), because authentication is outside the scope of this course project.

## Data model
**Product** (main collection): `name`*, `gender`* (men / women / unisex), `category`* (floral / woody / oriental / fresh / citrus / musky), `size`*, `price`* (≥ 0), `image`*, `description`, `featured`, `inStock`, timestamps. (* required)

**Order** (second collection, created by visitors at checkout): `ref`* (unique), `customer{name,email,phone}`*, `shipping{address,city,postalCode,notes}`, `paymentMethod` (cod / card), `items[{product,name,size,price,qty}]` (at least one), `totals{subtotal,shipping,total}`, `status`, timestamps.

Product ids are MongoDB ObjectId **strings** — never convert them with `Number()`.

## API
Errors are JSON: `{ "error": "message" }` — `400` for invalid data / invalid id, `404` when nothing is found.

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | `{ "status": "ok" }` |
| GET | `/api/products` | All products. Optional filters: `?gender=men\|women\|unisex`, `?category=floral\|woody\|oriental\|fresh\|citrus\|musky` (combinable) |
| GET | `/api/products/:id` | One product (400 invalid id, 404 not found) |
| POST | `/api/products` | Create a product (JSON body, required fields enforced) → `201` |
| PUT | `/api/products/:id` | Update fields of a product (400 / 404) |
| DELETE | `/api/products/:id` | Delete a product (400 / 404) |
| GET | `/api/orders` | List orders (newest first). Optional filters: `?status=pending\|confirmed\|shipped\|delivered\|cancelled`, `?email=` |
| GET | `/api/orders/:id` | One order (400 invalid id, 404 not found) |
| POST | `/api/orders` | Create an order. Body: `customer{name,email,phone}`, `shipping{address,city,postalCode?,notes?}`, `paymentMethod` (`cod`/`card`), `items[{product,qty}]`, optional `ref` (generated by the server when missing; `409` if it already exists). The server reads name, size and price from the database and computes the totals (shipping 150 EGP, free from 10,000 EGP) → `201` |

Example:
```bash
curl "http://localhost:5000/api/products?gender=men&category=woody"
curl -X POST http://localhost:5000/api/products -H "Content-Type: application/json" \
  -d '{"name":"Test","gender":"unisex","category":"citrus","size":"50ml","price":1200,"image":"assets/images/products/cevia-001.jpg"}'
```

## Screenshots

The following screenshots show the main pages of Cevia in both Light and Dark themes.

| Page | Light Theme | Dark Theme |
|---|---|---|
| Home | ![Home Light](frontend/docs/screenshots/home-light.png) | ![Home Dark](frontend/docs/screenshots/home-dark.png) |
| Shop | ![Shop Light](frontend/docs/screenshots/shop-light.png) | ![Shop Dark](frontend/docs/screenshots/shop-dark.png) |
| About | ![About Light](frontend/docs/screenshots/about-light.png) | ![About Dark](frontend/docs/screenshots/about-dark.png) |
| Login | ![Login Light](frontend/docs/screenshots/login-light.png) | ![Login Dark](frontend/docs/screenshots/login-dark.png) |
| Register | ![Register Light](frontend/docs/screenshots/register-light.png) | ![Register Dark](frontend/docs/screenshots/register-dark.png) |
| Product Details | ![Product Light](frontend/docs/screenshots/product-light.png) | ![Product Dark](frontend/docs/screenshots/product-dark.png) |
| Cart | ![Cart Light](frontend/docs/screenshots/cart-light.png) | ![Cart Dark](frontend/docs/screenshots/cart-dark.png) |
| Checkout | ![Checkout Light](frontend/docs/screenshots/checkout-light.png) | ![Checkout Dark](frontend/docs/screenshots/checkout-dark.png) |
| Manage Products | ![Manage Light](frontend/docs/screenshots/manage-light.png) | ![Manage Dark](frontend/docs/screenshots/manage-dark.png) |

## Project structure
```
cevia-store/
├── backend/
│   ├── server.js, db.js, data.js, seed.js
│   ├── models/            Product.js, Order.js
│   └── package.json, .env.example
└── frontend/
    ├── index.html, shop.html, product.html, cart.html, checkout.html,
    │   manage.html, login.html, register.html, about.html, terms.html, privacy.html
    ├── css/
    │   ├── variables.css    design tokens from Figma (colors, fonts, sizes, light/dark)
    │   ├── base.css         reset and global defaults
    │   ├── components.css   shared buttons and form inputs
    │   ├── layout.css       header and footer
    │   ├── hero.css, sections.css                 landing page
    │   └── shop.css, product.css, cart.css, manage.css, auth.css, info.css
    ├── js/
    │   ├── api.js           all fetch() calls to the backend
    │   ├── utils.js         shared constants (GENDERS, CATEGORIES) and formatPrice()
    │   ├── theme.js         dark/light theme
    │   ├── storage.js       cart helpers (localStorage)
    │   └── home.js, shop.js, product.js, cart.js, manage.js, auth.js
    ├── assets/              images/ (products, hero, banners), icons/, fonts/
    └── docs/                style-guide.md, screenshots/
```
All HTML files live in `frontend/`, so every page uses the same paths (`css/...`, `js/...`, `assets/...`). Never use `../`.

## Front-end building blocks

### Design tokens and theme
All colors, fonts and sizes are CSS variables in `css/variables.css`. Never hard-code them, or dark mode will break. Read `docs/style-guide.md` before writing CSS.

The theme is the `data-theme` attribute on `<html>`, set by `js/theme.js` and saved in `localStorage` (`cevia_theme`).
- `toggleTheme()` switches between light and dark.
- `document.addEventListener('themechange', e => e.detail.theme)` lets the header update its icon.

### Products (from the API)
Products are never hard-coded: pages load them through `js/api.js` (`fetchProducts`, `fetchProductById`, `createProduct`, `updateProduct`, `deleteProduct`, `createOrder`, `fetchOrders`).

- `gender`: men | women | unisex. `category`: floral | woody | oriental | fresh | citrus | musky.
- `price` is a number; always display it with `formatPrice(price)`.
- Products with `inStock: false` must not be added to the cart.

### Cart (`js/storage.js`)
The cart is stored in `localStorage` (`cevia_cart`) as `[{ id, qty }]`, where `id` is the product's MongoDB id **string**. Join it with the products from the API to get name, price and image.

`getCart()`, `addToCart(id, qty)`, `updateCartQty(id, qty)`, `removeFromCart(id)`, `getCartCount()`, `clearCart()`.

Header cart badge: `<span data-cart-count>0</span>`. It updates automatically after any cart change.

### Images
- Product images: `assets/images/products/cevia-001.jpg`, written from the `frontend/` root.
- On the landing page, images must have the exact width and height of the Figma design. Use `object-fit: cover` so they are cropped, not stretched.

### Fonts
Headings use Playfair Display Bold, a free substitute for the Figma heading font (Roslindale Deck Narrow Bold, commercial), as agreed with the TA. All other fonts are the same Google Fonts used in Figma. Always use `var(--font-display)` for headings.

### Page template
Every page loads files in this order:

```html
<head>
  <script src="js/theme.js"></script>   <!-- first, no defer: prevents a theme flash -->
  <link rel="stylesheet" href="css/variables.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/YOUR-PAGE.css">
</head>
<body>
  ...
  <script src="js/api.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/YOUR-PAGE.js"></script>
</body>
```

## Git workflow
- `main` is protected. Never push directly to it.
- Update before you start: `git checkout main`, then `git pull`.
- Create your branch: `git checkout -b feature/<short-name>` (for example `feature/shop-page`).
- Commit small and often, with a clear message: `feat(shop): add category filter`.
- Push your branch and open a Pull Request. At least one teammate reviews it before merging.
- Edit only your own files. In `backend/server.js`, each member writes only inside their own commented block.