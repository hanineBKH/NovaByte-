const Cart = require('../models/Cart');
const Order = require('../models/Order');
const stripe = require('../config/stripe');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { computeTotals, toCents } = require('../utils/pricing');
const { findValidCoupon } = require('../utils/coupons');

// POST /api/orders/checkout  { cartId, customer }
// 1) relit le panier en base  2) recalcule les prix  3) crée la commande "pending"  4) crée le PaymentIntent
exports.checkout = asyncHandler(async (req, res) => {
  const { cartId, customer } = req.body;

  const cart = await Cart.findOne({ cartId }).populate('items.product');
  const lines = cart ? cart.items.filter((i) => i.product) : [];
  if (lines.length === 0) throw new ApiError(400, 'Votre panier est vide');

  for (const l of lines) {
    if (l.product.stock < l.quantity) {
      throw new ApiError(409, `Stock insuffisant pour « ${l.product.name} » (${l.product.stock} restant)`);
    }
  }

  const items = lines.map((l) => ({
    product: l.product._id,
    name: l.product.name,
    price: l.product.price,
    quantity: l.quantity,
    category: l.product.category,
  }));
  const coupon = cart.couponCode ? await findValidCoupon(cart.couponCode, computeTotals(items).subtotal) : null;
  const totals = computeTotals(items, coupon);

  const order = await Order.create({
    user: req.user ? req.user._id : null,
    customer,
    items,
    ...totals,
    couponCode: coupon ? coupon.code : '',
    currency: 'eur',
    status: 'pending',
  });

  let intent;
  try {
    intent = await stripe.paymentIntents.create({
      amount: toCents(totals.total),
      currency: 'eur',
      automatic_payment_methods: { enabled: true },
      receipt_email: customer.email,
      metadata: { orderId: String(order._id), cartId },
    });
  } catch (err) {
    order.status = 'failed';
    await order.save();
    throw new ApiError(502, 'Le service de paiement est momentanément indisponible');
  }

  order.paymentIntentId = intent.id;
  await order.save();

  res.status(201).json({ orderId: String(order._id), clientSecret: intent.client_secret, amount: totals.total });
});

const publicOrder = (o) => ({
  _id: String(o._id),
  status: o.status,
  items: o.items,
  subtotal: o.subtotal,
  discount: o.discount || 0,
  couponCode: o.couponCode || '',
  shipping: o.shipping,
  total: o.total,
  currency: o.currency,
  createdAt: o.createdAt,
  paidAt: o.paidAt,
  customer: { name: o.customer && o.customer.name, city: o.customer && o.customer.city },
});

// GET /api/orders/mine  (connecté)
exports.mine = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json(orders.map(publicOrder));
});

// GET /api/orders/:id  (page de confirmation : l'identifiant Mongo sert de numéro de suivi)
exports.getOne = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).lean();
  if (!order) throw new ApiError(404, 'Commande introuvable');
  res.json(publicOrder(order));
});
