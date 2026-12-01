/**
 * Usage : npm run seed
 * Réinitialise TOUTE la base avec un jeu de données de démonstration complet :
 *   produits, comptes (admin + clients), avis, commandes réparties sur 30 jours, codes promo, favoris.
 */
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const { buildDataset } = require('./dataset');

async function main() {
  await connectDB();
  const data = await buildDataset();
  await Promise.all([Product, User, Review, Order, Coupon, Cart].map((m) => m.deleteMany({})));
  await Product.insertMany(data.products);
  await User.insertMany(data.users);
  await Coupon.insertMany(data.coupons);
  await Review.insertMany(data.reviews);
  await Order.insertMany(data.orders);
  console.log(`Base initialisée : ${data.products.length} produits, ${data.users.length} comptes, ${data.reviews.length} avis, ${data.orders.length} commandes, ${data.coupons.length} codes promo.`);
  console.log('Comptes : admin@novabyte.fr / Admin123!   et   camille@example.com / Demo1234!');
}

main()
  .catch((err) => {
    console.error('Échec du seed :', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
