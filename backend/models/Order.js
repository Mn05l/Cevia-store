const mongoose = require('mongoose');

// order item
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true, trim: true },
    size: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

// order schema
const orderSchema = new mongoose.Schema(
  {
    ref: { type: String, required: [true, 'Order reference is required'], unique: true, trim: true },
    customer: {
      name: { type: String, required: [true, 'Customer name is required'], trim: true },
      email: { type: String, required: [true, 'Customer email is required'], trim: true, lowercase: true },
      phone: { type: String, required: [true, 'Customer phone is required'], trim: true }
    },
    shipping: {
      address: { type: String, required: [true, 'Address is required'], trim: true },
      city: { type: String, required: [true, 'City is required'], trim: true },
      postalCode: { type: String, trim: true, default: '' },
      notes: { type: String, trim: true, default: '' }
    },
    paymentMethod: { type: String, enum: ['cod', 'card'], default: 'cod' },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'An order needs at least one item'
      }
    },
    totals: {
      subtotal: { type: Number, required: true, min: 0 },
      shipping: { type: Number, required: true, min: 0, default: 0 },
      total: { type: Number, required: true, min: 0 }
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);