const mongoose = require('mongoose');
const env = require('../config/env');

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, max: env.maxQtyPerLine },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    cartId: { type: String, required: true, unique: true }, // identifiant anonyme généré par le navigateur
    items: { type: [cartItemSchema], default: [] },
    couponCode: { type: String, default: '' },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + env.cartTtlDays * 24 * 3600 * 1000),
      index: { expires: 0 }, // index TTL : MongoDB supprime le panier à l'expiration
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);
