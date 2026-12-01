const Coupon = require('../models/Coupon');
const ApiError = require('./ApiError');

/** Retourne le code promo s'il est utilisable pour ce sous-total, sinon lève une erreur lisible. */
async function findValidCoupon(code, subtotal) {
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase(), active: true });
  if (!coupon) throw new ApiError(404, 'Ce code promo est inconnu');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Ce code promo a expiré');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, "Ce code promo n'est plus disponible");
  if (subtotal < coupon.minSubtotal) throw new ApiError(400, `Ce code nécessite un panier d'au moins ${coupon.minSubtotal} €`);
  return coupon;
}

module.exports = { findValidCoupon };
