const Product = require('../models/Product');
const { resolveProduct } = require('../utils/productLookup');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1, _id: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, reviews: -1 },
};

// GET /api/products?q=&category=&minPrice=&maxPrice=&inStock=&sort=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock, featured, sort, page, limit } = req.validatedQuery;

  const filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { brand: rx }];
  }
  if (category) filter.category = category;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.featured = true;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// GET /api/products/categories → nombre de produits par catégorie
exports.categories = asyncHandler(async (req, res) => {
  const rows = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  res.json(rows.map((r) => ({ category: r._id, count: r.count })));
});

// GET /api/products/:idOrSlug
exports.getOne = asyncHandler(async (req, res) => {
  res.json(await resolveProduct(req.params.idOrSlug));
});
