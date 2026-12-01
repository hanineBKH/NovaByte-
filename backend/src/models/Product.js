const mongoose = require('mongoose');

const CATEGORIES = ['cpu', 'motherboard', 'ram', 'gpu', 'storage', 'psu', 'case', 'laptop', 'monitor', 'peripheral'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true },
    description: { type: String, required: true, maxlength: 1200 },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, default: '' }, // URL optionnelle ; sinon le frontend dessine une illustration
    accent: { type: String, default: '#f0a35e' }, // couleur d'accent de l'illustration
    specs: { type: mongoose.Schema.Types.Mixed, default: {} }, // socket, tdp, wattage, ramType...
    rating: { type: Number, min: 0, max: 5, default: 4.5 },
    reviews: { type: Number, min: 0, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
