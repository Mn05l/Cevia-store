require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./db');

// Models (members 2 and 3 use them in their routes)
const Product = require('./models/Product');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Middleware (shared) ----------
app.use(cors());
app.use(express.json());

// Serve the Phase 1 pages, so http://localhost:5000 opens the store
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ========== Products routes (member 2) ==========
const productFields = Object.keys(Product.schema.paths).filter(
  (field) => !['_id', '__v', 'createdAt', 'updatedAt'].includes(field)
);

function isProductBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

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


// ---------- Fallbacks (keep these last) ----------
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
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
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not start the server:', err.message);
    process.exit(1);
  });