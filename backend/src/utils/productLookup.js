const mongoose = require('mongoose');
const Product = require('../models/Product');
const ApiError = require('./ApiError');

/** Retrouve un produit par identifiant Mongo ou par slug (404 si absent). */
async function resolveProduct(idOrSlug) {
  const query = mongoose.isValidObjectId(idOrSlug) ? Product.findById(idOrSlug) : Product.findOne({ slug: String(idOrSlug).toLowerCase() });
  const product = await query.lean();
  if (!product) throw new ApiError(404, 'Produit introuvable');
  return product;
}

module.exports = { resolveProduct };
