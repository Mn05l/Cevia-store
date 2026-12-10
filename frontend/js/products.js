/* ==========================================================================
   Cevia — Products Data
   Owner: member 1
   Rules: `id` is unique and never reused. Image name matches the id
   (id 1 -> cevia-001.jpg). gender and category must use the values below.
   ========================================================================== */

const CURRENCY = 'EGP';

const GENDERS = ['men', 'women', 'unisex'];
const CATEGORIES = ['floral', 'woody', 'oriental', 'fresh', 'citrus', 'musky'];

const products = [
  {
    id: 1,
    name: 'Coco Mademoiselle',
    gender: 'women',
    category: 'floral',
    size: '100ml',
    price: 6800,
    image: 'assets/images/products/cevia-001.jpg',
    description: 'Vibrant Sicilian orange and bergamot blooming into Turkish rose, jasmine, and warm patchouli.',
    featured: true,
    inStock: true
  },
  {
    id: 2,
    name: 'Libre Intense',
    gender: 'women',
    category: 'oriental',
    size: '90ml',
    price: 6200,
    image: 'assets/images/products/cevia-002.jpg',
    description: 'French lavender and mandarin wrapped in Moroccan orange blossom, orchid, and Madagascar vanilla.',
    featured: false,
    inStock: true
  },
  {
    id: 3,
    name: 'Miss Dior Blooming Bouquet',
    gender: 'women',
    category: 'floral',
    size: '100ml',
    price: 5900,
    image: 'assets/images/products/cevia-003.jpg',
    description: 'Delicate sweet pea and Calabrian bergamot layered over Damask rose, peony, and white musk.',
    featured: false,
    inStock: true
  },
  {
    id: 4,
    name: 'Delina',
    gender: 'women',
    category: 'floral',
    size: '75ml',
    price: 11500,
    image: 'assets/images/products/cevia-004.jpg',
    description: 'Crisp lychee and rhubarb blended with Turkish rose, peony, vanilla, and soft cashmeran.',
    featured: true,
    inStock: true
  },
  {
    id: 5,
    name: 'Good Girl',
    gender: 'women',
    category: 'oriental',
    size: '80ml',
    price: 5400,
    image: 'assets/images/products/cevia-005.jpg',
    description: 'Roasted coffee and almond balanced with jasmine sambac, tuberose, tonka bean, and cacao.',
    featured: false,
    inStock: true
  },
  {
    id: 6,
    name: 'Pure Musc For Her',
    gender: 'women',
    category: 'musky',
    size: '100ml',
    price: 5100,
    image: 'assets/images/products/cevia-006.jpg',
    description: 'Luminous white musk heart brightened by orange blossom, jasmine, and warm cashmeran.',
    featured: false,
    inStock: true
  },
  {
    id: 7,
    name: 'Bleu de Chanel',
    gender: 'men',
    category: 'woody',
    size: '100ml',
    price: 6900,
    image: 'assets/images/products/cevia-007.jpg',
    description: 'Fresh grapefruit, mint, and ginger grounded by dry cedarwood, sandalwood, and aromatic incense.',
    featured: true,
    inStock: true
  },
  {
    id: 8,
    name: 'Dior Sauvage',
    gender: 'men',
    category: 'fresh',
    size: '100ml',
    price: 6100,
    image: 'assets/images/products/cevia-008.jpg',
    description: 'Radiant Calabrian bergamot and Sichuan pepper over lavender, star anise, and smoky ambroxan.',
    featured: false,
    inStock: true
  },
  {
    id: 9,
    name: 'Creed Aventus',
    gender: 'men',
    category: 'fresh',
    size: '100ml',
    price: 13500,
    image: 'assets/images/products/cevia-009.jpg',
    description: 'Crisp pineapple, bergamot, and blackcurrant resting on smoky birch, patchouli, and oakmoss.',
    featured: false,
    inStock: true
  },
  {
    id: 10,
    name: 'Acqua di Gio Profumo',
    gender: 'men',
    category: 'citrus',
    size: '100ml',
    price: 5600,
    image: 'assets/images/products/cevia-010.jpg',
    description: 'Crisp sea notes and bergamot infused with rosemary, sage, patchouli, and dark incense.',
    featured: false,
    inStock: true
  },
  {
    id: 11,
    name: "Terre d'Hermes",
    gender: 'men',
    category: 'woody',
    size: '100ml',
    price: 5800,
    image: 'assets/images/products/cevia-011.jpg',
    description: 'Zesty orange and grapefruit contrasted with mineral flint, black pepper, atlas cedar, and vetiver.',
    featured: false,
    inStock: true
  },
  {
    id: 12,
    name: 'Stronger With You Intensely',
    gender: 'men',
    category: 'oriental',
    size: '100ml',
    price: 4950,
    image: 'assets/images/products/cevia-012.jpg',
    description: 'Spiced pink pepper and juniper melting into warm toffee, cinnamon, vanilla, and suede.',
    featured: false,
    inStock: true
  },
  {
    id: 13,
    name: 'Baccarat Rouge 540',
    gender: 'unisex',
    category: 'oriental',
    size: '70ml',
    price: 14200,
    image: 'assets/images/products/cevia-013.jpg',
    description: 'Airy saffron and Egyptian jasmine layered over mineral ambergris, fir resin, and cedarwood.',
    featured: true,
    inStock: true
  },
  {
    id: 14,
    name: 'Santal 33',
    gender: 'unisex',
    category: 'woody',
    size: '100ml',
    price: 11800,
    image: 'assets/images/products/cevia-014.jpg',
    description: 'Smoky Australian sandalwood and cedarwood spiced with cardamom, iris, violet, and supple leather.',
    featured: false,
    inStock: true
  },
  {
    id: 15,
    name: 'Tom Ford Oud Wood',
    gender: 'unisex',
    category: 'woody',
    size: '50ml',
    price: 10500,
    image: 'assets/images/products/cevia-015.jpg',
    description: 'Rare exotic oud and Brazilian rosewood warmed by cardamom, sandalwood, vetiver, and tonka bean.',
    featured: false,
    inStock: false
  },
  {
    id: 16,
    name: 'Mojave Ghost',
    gender: 'unisex',
    category: 'musky',
    size: '100ml',
    price: 9800,
    image: 'assets/images/products/cevia-016.jpg',
    description: 'Delicate ambrette and violet floating over sandalwood, magnolia, Chantilly musk, and crisp amber.',
    featured: false,
    inStock: true
  },
  {
    id: 17,
    name: 'Acqua di Parma Colonia',
    gender: 'unisex',
    category: 'citrus',
    size: '100ml',
    price: 6400,
    image: 'assets/images/products/cevia-017.jpg',
    description: 'Sunlit Sicilian lemon, sweet orange, and bergamot balanced with lavender, rosemary, and vetiver.',
    featured: false,
    inStock: true
  },
  {
    id: 18,
    name: 'Wood Sage & Sea Salt',
    gender: 'unisex',
    category: 'fresh',
    size: '100ml',
    price: 5700,
    image: 'assets/images/products/cevia-018.jpg',
    description: 'Fresh mineral sea salt and grapefruit grounded by earthy sage and soft ambrette seeds.',
    featured: false,
    inStock: true
  }
];

/* ---------- Helpers (everyone uses these instead of re-writing them) ---------- */

function getProductById(id) {
  return products.find(p => p.id === Number(id));
}

function getProductsByGender(gender) {
  return products.filter(p => p.gender === gender);
}

function getFeaturedProducts(limit = 4) {
  return products.filter(p => p.featured).slice(0, limit);
}

function formatPrice(price) {
  return `${price.toLocaleString('en-US')} ${CURRENCY}`;
}