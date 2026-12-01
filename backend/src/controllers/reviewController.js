const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const { resolveProduct } = require('../utils/productLookup');

// GET /api/products/:idOrSlug/reviews → avis + synthèse (moyenne, répartition par note)
exports.list = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.idOrSlug);
  const [items, groups] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Review.aggregate([{ $match: { product: new mongoose.Types.ObjectId(String(product._id)) } }, { $group: { _id: '$rating', n: { $sum: 1 } } }]),
  ]);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  groups.forEach((g) => (distribution[g._id] = g.n));
  const count = Object.values(distribution).reduce((a, b) => a + b, 0);
  const sum = Object.entries(distribution).reduce((a, [star, n]) => a + Number(star) * n, 0);
  res.json({ items, summary: { count, average: count ? Math.round((sum / count) * 10) / 10 : 0, distribution } });
});

// POST /api/products/:idOrSlug/reviews  (connecté) : crée ou remplace l'avis du client
exports.create = asyncHandler(async (req, res) => {
  const product = await resolveProduct(req.params.idOrSlug);
  const { rating, title, comment } = req.body;

  // « Achat vérifié » si le client a une commande payée contenant ce produit
  const verified = !!(await Order.exists({ user: req.user._id, status: { $in: ['paid', 'shipped', 'delivered'] }, 'items.product': product._id }));

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    { rating, title, comment, verified, authorName: req.user.name },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Met à jour la note moyenne affichée sur le produit
  const [agg] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(product._id)) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  if (agg) await Product.updateOne({ _id: product._id }, { rating: Math.round(agg.avg * 10) / 10, reviews: agg.n });

  res.status(201).json(review);
});
