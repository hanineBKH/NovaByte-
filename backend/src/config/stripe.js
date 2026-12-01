const Stripe = require('stripe');
const env = require('./env');

// Instance unique du client Stripe (clé secrète lue depuis les variables d'environnement)
module.exports = new Stripe(env.stripeSecretKey);
