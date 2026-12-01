// Fabrique un "faux Query Mongoose" chaînable (.sort().skip().limit().lean()) que l'on peut await
exports.mockQuery = (result) => {
  const q = {
    sort: jest.fn(() => q),
    skip: jest.fn(() => q),
    limit: jest.fn(() => q),
    select: jest.fn(() => q),
    populate: jest.fn(() => q),
    lean: jest.fn(() => q),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
  return q;
};

exports.PRODUCT_ID = '64b7f0f2a1b2c3d4e5f60718';
exports.CART_ID = '3f2b8c1e-9d4a-4b6e-8a7c-1d2e3f4a5b6c';

// Génère un JWT valide pour un utilisateur fictif (utilisé avec un User.findById simulé)
const jwt = require('jsonwebtoken');
const env = require('../src/config/env');
exports.tokenFor = (id = 'u1') => jwt.sign({ id }, env.jwtSecret, { expiresIn: '1h' });
