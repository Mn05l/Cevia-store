// load .env
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./db');

// models
const Product = require('./models/Product');
const Order = require('./models/Order');

// create the app
const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Middleware (shared) ----------
// cors settings
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      const err = new Error('Origin not allowed by CORS');
      err.status = 403;
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
// read json body
app.use(express.json());

// serve the frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ========== Products routes (member 2) ==========
// allowed product fields
const productFields = Object.keys(Product.schema.paths).filter(
  (field) => !['_id', '__v', 'createdAt', 'updatedAt'].includes(field)
);

function isProductBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

// get all products (with filters)
app.get('/api/products', async (req, res, next) => {
  try {
    const filter = {};

    for (const field of ['category', 'gender']) {
      if (req.query[field] === undefined) {
        continue;
      }

      if (typeof req.query[field] !== 'string') {
        return res.status(400).json({ error: `${field} must be a string` });
      }

      const allowedValues = Product.schema.path(field).enumValues;
      if (!allowedValues.includes(req.query[field])) {
        return res.status(400).json({ error: `${field} must be one of: ${allowedValues.join(', ')}` });
      }

      filter[field] = req.query[field];
    }

    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    next(err);
  }
});

// get one product
app.get('/api/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
});

// add product
app.post('/api/products', async (req, res, next) => {
  try {
    if (!isProductBody(req.body)) {
      return res.status(400).json({ error: 'Product body must be a JSON object' });
    }

    const unknownFields = Object.keys(req.body).filter((field) => !productFields.includes(field));
    if (unknownFields.length > 0) {
      return res.status(400).json({ error: `Unknown product field(s): ${unknownFields.join(', ')}` });
    }

    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// edit product
app.put('/api/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    if (!isProductBody(req.body) || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'Product body must be a non-empty JSON object' });
    }

    const unknownFields = Object.keys(req.body).filter((field) => !productFields.includes(field));
    if (unknownFields.length > 0) {
      return res.status(400).json({ error: `Unknown product field(s): ${unknownFields.join(', ')}` });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
});

// delete product
app.delete('/api/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted', product });
  } catch (err) {
    next(err);
  }
});


// ========== Orders routes (member 3) ==========
// order settings
const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_METHODS = ['cod', 'card'];
const SHIPPING_FEE = 150;
const FREE_SHIPPING_THRESHOLD = 10000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// make order reference
function generateOrderRef() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `CEV-${y}${m}${d}-${rand}`;
}

// check order data
function validateOrderPayload(body) {
  const errors = [];

  if (!isPlainObject(body)) {
    return { errors: ['Request body must be a JSON object'] };
  }

  const { customer, shipping, items } = body;
  const paymentMethod = body.paymentMethod === undefined ? 'cod' : body.paymentMethod;

  if (!isPlainObject(customer)) {
    errors.push('customer object is required');
  } else {
    const name = typeof customer.name === 'string' ? customer.name.trim() : '';
    const email = typeof customer.email === 'string' ? customer.email.trim().toLowerCase() : '';
    const phone = typeof customer.phone === 'string' ? customer.phone.trim() : '';
    const phoneDigits = phone.replace(/\D/g, '');

    if (name.length < 2) errors.push('customer.name must be at least 2 characters');
    if (!EMAIL_REGEX.test(email)) errors.push('customer.email must be a valid email address');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.push('customer.phone must contain 10 to 15 digits');
    }
  }

  if (!isPlainObject(shipping)) {
    errors.push('shipping object is required');
  } else {
    const address = typeof shipping.address === 'string' ? shipping.address.trim() : '';
    const city = typeof shipping.city === 'string' ? shipping.city.trim() : '';
    const postalCode = typeof shipping.postalCode === 'string' ? shipping.postalCode.trim() : '';

    if (address.length < 5) errors.push('shipping.address must be at least 5 characters');
    if (!city) errors.push('shipping.city is required');
    if (postalCode && !/^\d{5}$/.test(postalCode)) {
      errors.push('shipping.postalCode must be 5 digits');
    }
  }

  if (typeof paymentMethod !== 'string' || !PAYMENT_METHODS.includes(paymentMethod)) {
    errors.push(`paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}`);
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('items must be a non-empty array');
  } else {
    items.forEach((item, index) => {
      if (!isPlainObject(item)) {
        errors.push(`items[${index}] must be an object`);
        return;
      }
      const productId = item.product || item.id;
      if (!productId || !mongoose.isObjectIdOrHexString(String(productId))) {
        errors.push(`items[${index}].product must be a valid product ID`);
      }
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        errors.push(`items[${index}].qty must be an integer of at least 1`);
      }
    });
  }

  return { errors };
}

// get orders
app.get('/api/orders', async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status !== undefined) {
      if (typeof req.query.status !== 'string' || !ORDER_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          error: `status must be one of: ${ORDER_STATUSES.join(', ')}`
        });
      }
      filter.status = req.query.status;
    }

    if (req.query.email !== undefined) {
      if (typeof req.query.email !== 'string' || !req.query.email.trim()) {
        return res.status(400).json({ error: 'email must be a non-empty string' });
      }
      filter['customer.email'] = req.query.email.trim().toLowerCase();
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// get one order
app.get('/api/orders/:id', async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

// create order (the server calculates the prices)
app.post('/api/orders', async (req, res, next) => {
  try {
    const { errors } = validateOrderPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], details: errors });
    }

    // get the products from the database
    const requestedIds = [...new Set(req.body.items.map((item) => String(item.product || item.id)))];
    const dbProducts = await Product.find({ _id: { $in: requestedIds } });
    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    // check each item
    const resolvedItems = [];
    for (const item of req.body.items) {
      const productId = String(item.product || item.id);
      const dbProduct = productMap.get(productId);
      if (!dbProduct) {
        return res.status(400).json({ error: `Product not found: ${productId}` });
      }
      if (!dbProduct.inStock) {
        return res.status(400).json({ error: `Product is out of stock: ${dbProduct.name}` });
      }
      resolvedItems.push({
        product: dbProduct._id,
        name: dbProduct.name,
        size: dbProduct.size,
        price: dbProduct.price,
        qty: Number(item.qty)
      });
    }

    // totals and shipping
    const subtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shippingCost;

    const ref =
      typeof req.body.ref === 'string' && req.body.ref.trim()
        ? req.body.ref.trim()
        : generateOrderRef();

    // save order
    const order = await Order.create({
      ref,
      customer: {
        name: req.body.customer.name.trim(),
        email: req.body.customer.email.trim().toLowerCase(),
        phone: req.body.customer.phone.trim()
      },
      shipping: {
        address: req.body.shipping.address.trim(),
        city: req.body.shipping.city.trim(),
        postalCode: typeof req.body.shipping.postalCode === 'string' ? req.body.shipping.postalCode.trim() : '',
        notes: typeof req.body.shipping.notes === 'string' ? req.body.shipping.notes.trim() : ''
      },
      paymentMethod: req.body.paymentMethod || 'cod',
      items: resolvedItems,
      totals: {
        subtotal,
        shipping: shippingCost,
        total
      }
    });

    res.status(201).json(order);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'An order with this reference already exists' });
    }
    next(err);
  }
});


// ---------- Fallbacks (keep these last) ----------
// unknown api route
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  if (err.status === 403) {
    return res.status(403).json({ error: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A record with these values already exists' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// ---------- Start ----------
// connect to database, then start the server
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not start the server:', err.message);
    process.exit(1);
  });
