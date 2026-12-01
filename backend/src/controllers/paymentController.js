const stripe = require('../config/stripe');
const env = require('../config/env');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');

/** payment_intent.succeeded : passe la commande en "paid", décrémente les stocks, vide le panier. */
async function handleSucceeded(intent) {
  const { orderId, cartId } = intent.metadata || {};
  if (!orderId) return;

  // Transition atomique pending -> paid : un webhook rejoué ne traite donc jamais deux fois la même commande.
  const order = await Order.findOneAndUpdate({ _id: orderId, status: 'pending' }, { status: 'paid', paidAt: new Date() }, { new: true });
  if (!order) return;

  for (const item of order.items) {
    await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
  }
  if (order.couponCode) await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  if (cartId) await Cart.deleteOne({ cartId });
}

async function handleFailed(intent) {
  const { orderId } = intent.metadata || {};
  if (orderId) await Order.updateOne({ _id: orderId, status: 'pending' }, { status: 'failed' });
}

// POST /api/webhooks/stripe  (corps BRUT requis pour vérifier la signature)
exports.stripeWebhook = async (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], env.stripeWebhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === 'payment_intent.succeeded') await handleSucceeded(event.data.object);
    else if (event.type === 'payment_intent.payment_failed') await handleFailed(event.data.object);
    res.json({ received: true });
  } catch (err) {
    console.error('Erreur traitement webhook', err);
    res.status(500).json({ message: 'Erreur de traitement du webhook' }); // Stripe réessaiera
  }
};
