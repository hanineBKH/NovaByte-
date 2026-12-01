const env = require('../config/env');

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const toCents = (euros) => Math.round(euros * 100);

/**
 * Calcule sous-total, remise, frais de port et total à partir de lignes { price, quantity }
 * et d'un éventuel code promo { type: 'percent' | 'fixed' | 'shipping', value }.
 * Le calcul est TOUJOURS fait côté serveur : le client ne peut pas imposer un prix.
 */
function computeTotals(lines, coupon = null) {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.price * l.quantity, 0));

  let discount = 0;
  if (coupon && subtotal > 0) {
    if (coupon.type === 'percent') discount = round2((subtotal * coupon.value) / 100);
    else if (coupon.type === 'fixed') discount = Math.min(round2(coupon.value), subtotal);
  }

  const discounted = round2(subtotal - discount);
  const freeShipping = coupon && coupon.type === 'shipping';
  const shipping = subtotal === 0 || freeShipping || discounted >= env.freeShippingThreshold ? 0 : env.shippingFlat;
  return { subtotal, discount, shipping, total: round2(discounted + shipping) };
}

module.exports = { round2, toCents, computeTotals };
