const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const env = require('./config/env');
const connectDB = require('./config/db');
const routes = require('./routes');
const { stripeWebhook } = require('./controllers/paymentController');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.clientUrls }));

// Connexion MongoDB garantie avant chaque requête (indispensable sur Vercel)
let dbPromise;
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  try {
    dbPromise ??= connectDB();
    await dbPromise;
    next();
  } catch (err) {
    dbPromise = null;
    console.error('Connexion MongoDB impossible :', err.message);
    res.status(503).json({ message: 'Base de données indisponible' });
  }
});

// IMPORTANT : le webhook Stripe doit recevoir le corps brut, donc il est déclaré AVANT express.json()
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhook);

app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;