# Cevia — Online Perfume Store


## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)

### Installation & Setup
1. Navigate to the `backend` folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create your local `.env` file from the example template:
   - **Windows (PowerShell):**
     ```powershell
     copy .env.example .env
     ```
   - **Mac / Linux:**
     ```bash
     cp .env.example .env
     ```
3. Open `backend/.env` and paste the shared `MONGO_URI` connection string (do **not** commit `.env` to GitHub).

### Running the Project
- **Seed the database** *(optional — only needed once if the shared database is empty)*:
  ```bash
  npm run seed
  ```
- **Start the development server:**
  ```bash
  npm run dev
  ```
- Open `http://localhost:5000` in your browser to view the store, or `http://localhost:5000/api/health` to check the API status.




Front-end (Phase 1) of **Cevia**, an online perfume store with men's, women's and unisex fragrances: shop with search and filters, product details, cart and checkout, login/register and information pages.

Built with **HTML, CSS and JavaScript only** (no frameworks, no page builders) for the Web Programming course, Faculty of Computers and Data Science, Alexandria University, Fall 2026. Phase 2 will connect a backend and a database.

The landing page recreates the *Premium Stays Website Template* Figma design (light and dark themes). All other pages are our own design.

## Pages

| Page | File |
|---|---|
| Landing page | `index.html` |
| Shop (search and filters) | `shop.html` |
| Product details (`product.html?id=<id>`) | `product.html` |
| Cart | `cart.html` |
| Checkout | `checkout.html` |
| Login | `login.html` |
| Register | `register.html` |
| About us | `about.html` |
| Terms | `terms.html` |
| Privacy policy | `privacy.html` |

## Getting started

1. Clone the repo: `git clone <repo-url>`
2. Open the folder in VS Code and install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

There is no build step. Use Live Server (not a double click on the file) so `localStorage` behaves the same on every page.

## Project structure

```
cevia-store/
├── index.html, shop.html, product.html, cart.html, checkout.html,
│   login.html, register.html, about.html, terms.html, privacy.html
├── css/
│   ├── variables.css    design tokens from Figma (colors, fonts, sizes, light/dark)
│   ├── base.css         reset and global defaults
│   ├── components.css   shared buttons and form inputs
│   ├── layout.css       header and footer
│   ├── hero.css, sections.css                 landing page
│   └── shop.css, product.css, cart.css, auth.css, info.css
├── js/
│   ├── theme.js         dark/light theme
│   ├── storage.js       cart helpers (localStorage)
│   ├── products.js      product data and helpers
│   └── home.js, shop.js, product.js, cart.js, auth.js
├── assets/
│   ├── images/ (products, hero, banners)
│   ├── icons/
│   └── fonts/
└── docs/
    └── style-guide.md
```

All HTML files live in the project root, so every page uses the same paths (`css/...`, `js/...`, `assets/...`). Never use `../`.

## Shared building blocks

### Design tokens and theme
All colors, fonts and sizes are CSS variables in `css/variables.css`. **Never hard-code them**, or dark mode will break. Read `docs/style-guide.md` before writing CSS.

The theme is the `data-theme` attribute on `<html>`, set by `js/theme.js` and saved in `localStorage` (`cevia_theme`).

- `toggleTheme()` switches between light and dark.
- `document.addEventListener('themechange', e => e.detail.theme)` lets the header update its icon.

### Products (`js/products.js`)
Each product has: `id, name, gender, category, size, price, image, description, featured, inStock`.

- `gender`: `men | women | unisex` (`GENDERS`).
- `category`: `floral | woody | oriental | fresh | citrus | musky` (`CATEGORIES`).
- `price` is a number. Always display it with `formatPrice(price)`.
- Products with `inStock: false` must not be added to the cart.

Helpers: `getProductById(id)` (returns `undefined` if not found), `getProductsByGender(gender)`, `getFeaturedProducts(limit)`, `formatPrice(price)`.

### Cart (`js/storage.js`)
The cart is stored in `localStorage` (`cevia_cart`) as `[{ id, qty }]`. Join it with `getProductById(id)` to get name, price and image.

`getCart()`, `addToCart(id, qty)`, `updateCartQty(id, qty)`, `removeFromCart(id)`, `getCartCount()`, `clearCart()`.

Header cart badge: `<span data-cart-count>0</span>`. It updates automatically after any cart change.

### Images
- Product images: `assets/images/products/cevia-001.jpg` (the number matches the product `id`).
- Image paths are written from the project root: `assets/images/products/cevia-001.jpg`.
- On the landing page, images must have the exact width and height of the Figma design. Use `object-fit: cover` so they are cropped, not stretched.

### Fonts
Headings use **Playfair Display Bold**, a free substitute for the Figma heading font (Roslindale Deck Narrow Bold, commercial), as agreed with the TA. All other fonts are the same Google Fonts used in Figma. Always use `var(--font-display)` for headings.

## Page template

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
  <script src="js/products.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/YOUR-PAGE.js"></script>
</body>
```

## Git workflow

1. `main` is protected. Never push directly to it.
2. Update before you start: `git checkout main`, then `git pull`.
3. Create your branch: `git checkout -b feature/<short-name>` (for example `feature/shop-page`).
4. Commit small and often, with a clear message: `feat(shop): add category filter`.
5. Push your branch and open a **Pull Request**. At least one teammate reviews it before merging.
6. Edit only your own files (see the table below). If you need a change in someone else's file, ask them.

## Team roles (temporary — remove before submission)

| # | Member | Responsible for | Files |
|---|---|---|---|
| 1 | [member 1] | Repo, design tokens, theme, cart helpers, products data | `css/variables.css`, `css/base.css`, `css/components.css`, `js/theme.js`, `js/storage.js`, `js/products.js`, `assets/images/products/`, `docs/` |
| 2 | [member 2] | Landing page: header and hero | `index.html` (header + hero blocks), `css/hero.css`, `css/layout.css` (header part) |
| 3 | [member 3] | Landing page: product cards, banners, footer | `index.html` (sections + footer blocks), `css/sections.css`, `css/layout.css` (footer part), `js/home.js` |
| 4 | [member 4] | Shop / category page, search, filters | `shop.html`, `css/shop.css`, `js/shop.js` |
| 5 | [member 5] | Product details page | `product.html`, `css/product.css`, `js/product.js` |
| 6 | [member 6] | Cart and checkout | `cart.html`, `checkout.html`, `css/cart.css`, `js/cart.js` |
| 7 | [member 7] | Login, register, about, policies | `login.html`, `register.html`, `about.html`, `terms.html`, `privacy.html`, `css/auth.css`, `css/info.css`, `js/auth.js` |

Shared files: `index.html` and `css/layout.css` are edited by members 2 and 3. Each one writes only inside their own commented block.
