const Cart = require('../models/Cart');
const Product = require('../models/Product');
const env = require('../config/env');
const { findValidCoupon } = require('../utils/coupons');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { round2, computeTotals } = require('../utils/pricing');

const idOf = (p) => String(p && p._id ? p._id : p);
const refreshExpiry = (cart) => {
  cart.expiresAt = new Date(Date.now() + env.cartTtlDays * 24 * 3600 * 1000);
};

/** Transforme un panier Mongo (populé) en réponse API avec totaux calculés. */
function serializeCart(cart, coupon = null) {
  const items = cart.items
    .filter((i) => i.product && i.product._id)
    .map((i) => ({
      product: {
        _id: idOf(i.product),
        name: i.product.name,
        slug: i.product.slug,
        brand: i.product.brand,
        category: i.product.category,
        price: i.product.price,
        stock: i.product.stock,
        image: i.product.image,
        accent: i.product.accent,
      },
      quantity: i.quantity,
      lineTotal: round2(i.product.price * i.quantity),
    }));
  const totals = computeTotals(items.map((i) => ({ price: i.product.price, quantity: i.quantity })), coupon);
  return {
    cartId: cart.cartId,
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    ...totals,
    coupon: coupon ? { code: coupon.code, type: coupon.type, value: coupon.value, description: coupon.description } : null,
    freeShippingThreshold: env.freeShippingThreshold,
  };
}

const emptyCart = (cartId) => serializeCart({ cartId, items: [] });

async function getOrCreateCart(cartId) {
  return (await Cart.findOne({ cartId })) || Cart.create({ cartId, items: [] });
}

/** Sérialise le panier en y appliquant son code promo s'il est toujours valable. */
async function present(cart) {
  const base = serializeCart(cart);
  if (!cart.couponCode) return base;
  try {
    return serializeCart(cart, await findValidCoupon(cart.couponCode, base.subtotal));
  } catch (err) {
    return { ...base, couponWarning: err.message }; // le code n'est plus valable (expiré, minimum non atteint...)
  }
}

async function respond(res, cart, status = 200) {
  refreshExpiry(cart);
  await cart.save();
  await cart.populate('items.product');
  res.status(status).json(await present(cart));
}

// GET /api/cart/:cartId
exports.getCart = asyncHandler(async (req, res) => {
  const { cartId } = req.params;
  const cart = await Cart.findOne({ cartId }).populate('items.product');
  res.json(cart ? await present(cart) : emptyCart(cartId));
});

// POST /api/cart/:cartId/items  { productId, quantity }
exports.addItem = asyncHandler(async (req, res) => {
  const { cartId } = req.params;
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId).lean();
  if (!product) throw new ApiError(404, 'Produit introuvable');
  if (product.stock <= 0) throw new ApiError(409, 'Ce produit est en rupture de stock');

  const cart = await getOrCreateCart(cartId);
  const line = cart.items.find((i) => idOf(i.product) === String(product._id));
  const wanted = (line ? line.quantity : 0) + quantity;

  if (wanted > product.stock) throw new ApiError(409, `Stock insuffisant : ${product.stock} exemplaire(s) disponible(s)`);
  if (wanted > env.maxQtyPerLine) throw new ApiError(409, `Maximum ${env.maxQtyPerLine} exemplaires par produit`);

  if (line) line.quantity = wanted;
  else cart.items.push({ product: product._id, quantity });

  await respond(res, cart, 201);
});

// PATCH /api/cart/:cartId/items/:productId  { quantity }
exports.updateItem = asyncHandler(async (req, res) => {
  const { cartId, productId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ cartId });
  const line = cart && cart.items.find((i) => idOf(i.product) === productId);
  if (!line) throw new ApiError(404, 'Article absent du panier');

  const product = await Product.findById(productId).lean();
  if (!product) throw new ApiError(404, 'Produit introuvable');
  if (quantity > product.stock) throw new ApiError(409, `Stock insuffisant : ${product.stock} exemplaire(s) disponible(s)`);

  line.quantity = quantity;
  await respond(res, cart);
});

// DELETE /api/cart/:cartId/items/:productId
exports.removeItem = asyncHandler(async (req, res) => {
  const { cartId, productId } = req.params;
  const cart = await Cart.findOne({ cartId });
  if (!cart) return res.json(emptyCart(cartId));

  cart.items = cart.items.filter((i) => idOf(i.product) !== productId);
  await respond(res, cart);
});

// DELETE /api/cart/:cartId
exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.deleteOne({ cartId: req.params.cartId });
  res.json(emptyCart(req.params.cartId));
});

// POST /api/cart/:cartId/coupon  { code }
exports.applyCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ cartId: req.params.cartId });
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Votre panier est vide');
  await cart.populate('items.product');
  const coupon = await findValidCoupon(req.body.code, serializeCart(cart).subtotal);
  cart.couponCode = coupon.code;
  await cart.save();
  res.json(serializeCart(cart, coupon));
});

// DELETE /api/cart/:cartId/coupon
exports.removeCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ cartId: req.params.cartId });
  if (!cart) return res.json(emptyCart(req.params.cartId));
  cart.couponCode = '';
  await respond(res, cart);
});

exports.serializeCart = serializeCart;
