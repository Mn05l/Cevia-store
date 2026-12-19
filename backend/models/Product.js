const mongoose = require('mongoose');

const GENDERS = ['men', 'women', 'unisex'];
const CATEGORIES = ['floral', 'woody', 'oriental', 'fresh', 'citrus', 'musky'];

// product schema
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: { values: GENDERS, message: 'Gender must be one of: ' + GENDERS.join(', ') }
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') }
    },
    size: { type: String, required: [true, 'Size is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    image: { type: String, required: [true, 'Image path is required'], trim: true },
    description: { type: String, trim: true, default: '' },
    featured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);