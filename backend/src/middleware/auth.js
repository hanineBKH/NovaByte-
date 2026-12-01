const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (userId) => jwt.sign({ id: String(userId) }, env.jwtSecret, { expiresIn: '7d' });

async function userFromHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.slice(7), env.jwtSecret);
    return await User.findById(payload.id);
  } catch {
    return null;
  }
}

// Exige un utilisateur connecté
const requireAuth = asyncHandler(async (req, res, next) => {
  const user = await userFromHeader(req);
  if (!user) throw new ApiError(401, 'Connexion requise');
  req.user = user;
  next();
});

// Attache l'utilisateur s'il est connecté, sinon continue (achat invité autorisé)
const optionalAuth = asyncHandler(async (req, res, next) => {
  req.user = await userFromHeader(req);
  next();
});

// Exige un administrateur
const requireAdmin = [
  requireAuth,
  (req, res, next) => (req.user.role === 'admin' ? next() : next(new ApiError(403, 'Accès réservé aux administrateurs'))),
];

module.exports = { signToken, requireAuth, optionalAuth, requireAdmin };
