const User = require('../models/User');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ids = async (userId) => ((await User.findById(userId).select('wishlist').lean()).wishlist || []).map(String);

// GET /api/wishlist → produits favoris complets
exports.list = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist').lean();
  res.json({ items: user.wishlist || [], ids: (user.wishlist || []).map((p) => String(p._id)) });
});

// POST /api/wishlist/:productId
exports.add = asyncHandler(async (req, res) => {
  if (!(await Product.findById(req.params.productId).lean())) throw new ApiError(404, 'Produit introuvable');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { wishlist: req.params.productId } });
  res.status(201).json({ ids: await ids(req.user._id) });
});

// DELETE /api/wishlist/:productId
exports.remove = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { wishlist: req.params.productId } });
  res.json({ ids: await ids(req.user._id) });
});
