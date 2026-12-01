const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const PAID = ['paid', 'shipped', 'delivered'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/admin/stats : chiffres clés pour le tableau de bord
exports.stats = asyncHandler(async (req, res) => {
  const DAYS = 14;
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (DAYS - 1));

  const [totals, byDay, statuses, top, lowStock, customers, products] = await Promise.all([
    Order.aggregate([{ $match: { status: { $in: PAID } } }, { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $in: PAID }, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $in: PAID } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, quantity: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      { $sort: { quantity: -1 } },
      { $limit: 5 },
    ]),
    Product.find({ stock: { $lte: 3 } }).sort({ stock: 1 }).limit(8).select('name slug stock').lean(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
  ]);

  // Une valeur par jour, même les jours sans vente
  const map = new Map(byDay.map((d) => [d._id, d]));
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, revenue: map.get(key)?.revenue || 0, orders: map.get(key)?.orders || 0 };
  });

  const { revenue = 0, orders = 0 } = totals[0] || {};
  res.json({
    revenue,
    orders,
    averageBasket: orders ? Math.round((revenue / orders) * 100) / 100 : 0,
    customers,
    products,
    days,
    statuses: Object.fromEntries(statuses.map((s) => [s._id, s.count])),
    topProducts: top.map((t) => ({ productId: t._id, name: t.name, quantity: t.quantity, revenue: t.revenue })),
    lowStock,
  });
});

// GET /api/admin/orders?status=&page=&limit=
exports.orders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validatedQuery;
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  res.json({
    items: items.map((o) => ({
      _id: String(o._id),
      status: o.status,
      total: o.total,
      discount: o.discount || 0,
      couponCode: o.couponCode || '',
      createdAt: o.createdAt,
      itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
      customer: { name: o.customer.name, email: o.customer.email, city: o.customer.city },
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

const NEXT = { paid: ['shipped'], shipped: ['delivered'] };

// PATCH /api/admin/orders/:id/status  { status: 'shipped' | 'delivered' }
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Commande introuvable');
  if (!(NEXT[order.status] || []).includes(req.body.status)) {
    throw new ApiError(409, `Impossible de passer une commande « ${order.status} » à « ${req.body.status} »`);
  }
  order.status = req.body.status;
  await order.save();
  res.json({ _id: String(order._id), status: order.status });
});

// GET /api/admin/products?q=&page=&limit=
exports.products = asyncHandler(async (req, res) => {
  const { q, page, limit } = req.validatedQuery;
  const filter = q ? { $or: [{ name: new RegExp(escapeRegex(q), 'i') }, { brand: new RegExp(escapeRegex(q), 'i') }] } : {};
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ category: 1, name: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// POST /api/admin/products
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...req.body, slug: slugify(`${req.body.name}-${Date.now().toString(36).slice(-4)}`) });
  res.status(201).json(product);
});

// PATCH /api/admin/products/:id
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).lean();
  if (!product) throw new ApiError(404, 'Produit introuvable');
  res.json(product);
});

// DELETE /api/admin/products/:id
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Produit introuvable');
  res.status(204).end();
});
