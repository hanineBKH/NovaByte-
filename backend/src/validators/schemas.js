const { z } = require('zod');
const { CATEGORIES } = require('../models/Product');
const env = require('../config/env');

const uuid = z.string().uuid('Identifiant de panier invalide');

const productQuery = z.object({
  q: z.string().trim().max(60).optional(),
  category: z.enum(CATEGORIES).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

const cartIdParams = z.object({ cartId: uuid });
const cartItemParams = z.object({ cartId: uuid, productId: z.string().length(24, 'Identifiant produit invalide') });

const addItemBody = z.object({
  productId: z.string().length(24, 'Identifiant produit invalide'),
  quantity: z.coerce.number().int().min(1).max(env.maxQtyPerLine).default(1),
});

const updateItemBody = z.object({
  quantity: z.coerce.number().int().min(1).max(env.maxQtyPerLine),
});

const checkoutBody = z.object({
  cartId: uuid,
  customer: z.object({
    name: z.string().trim().min(2, 'Nom trop court').max(80),
    email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
    phone: z.string().trim().max(20).optional().default(''),
    address: z.string().trim().min(5, 'Adresse trop courte').max(120),
    city: z.string().trim().min(2, 'Ville invalide').max(60),
    postalCode: z.string().trim().min(4, 'Code postal invalide').max(10),
    country: z.string().trim().length(2).toUpperCase().default('FR'),
  }),
});

const registerBody = z.object({
  name: z.string().trim().min(2, 'Nom trop court').max(80),
  email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères').max(72),
});

const loginBody = z.object({
  email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
  password: z.string().min(1, 'Mot de passe requis'),
});

const couponBody = z.object({ code: z.string().trim().min(2, 'Saisissez un code').max(30) });

const reviewBody = z.object({
  rating: z.coerce.number().int().min(1, 'Choisissez une note').max(5),
  title: z.string().trim().max(80).optional().default(''),
  comment: z.string().trim().min(10, 'Votre avis doit faire au moins 10 caractères').max(1000),
});

const adminProductBody = z.object({
  name: z.string().trim().min(3).max(140),
  brand: z.string().trim().min(1).max(60),
  description: z.string().trim().min(10).max(1200),
  price: z.coerce.number().min(0),
  category: z.enum(CATEGORIES),
  stock: z.coerce.number().int().min(0),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  image: z.string().trim().max(500).optional(),
  featured: z.boolean().optional(),
  specs: z.record(z.any()).optional(),
});
const adminProductUpdate = adminProductBody.partial();

const adminOrderStatus = z.object({ status: z.enum(['shipped', 'delivered']) });
const adminListQuery = z.object({
  q: z.string().trim().max(60).optional(),
  status: z.enum(['pending', 'paid', 'failed', 'shipped', 'delivered']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  couponBody, reviewBody, adminProductBody, adminProductUpdate, adminOrderStatus, adminListQuery, productQuery, cartIdParams, cartItemParams, addItemBody, updateItemBody, checkoutBody, registerBody, loginBody };
