require('dotenv').config({ quiet: true });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/novabyte',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-a-changer',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  cartTtlDays: 7,
  maxQtyPerLine: 10,
  freeShippingThreshold: 150, // livraison offerte à partir de 150 €
  shippingFlat: 6.9,
};

module.exports = env;
