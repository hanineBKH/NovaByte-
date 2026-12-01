const request = require('supertest');
const { mockQuery, PRODUCT_ID, tokenFor } = require('./helpers');

jest.mock('../src/models/Product', () => ({ findById: jest.fn(), CATEGORIES: ['cpu'] }));
jest.mock('../src/models/User', () => ({ findById: jest.fn(), updateOne: jest.fn() }));

const Product = require('../src/models/Product');
const User = require('../src/models/User');
const app = require('../src/app');

const auth = () => ({ Authorization: `Bearer ${tokenFor()}` });
beforeEach(() => {
  jest.clearAllMocks();
});

test('les favoris exigent une connexion', async () => {
  const res = await request(app).get('/api/wishlist');
  expect(res.status).toBe(401);
});

test('liste les produits favoris', async () => {
  User.findById
    .mockResolvedValueOnce({ _id: 'u1' }) // requireAuth
    .mockReturnValueOnce(mockQuery({ wishlist: [{ _id: PRODUCT_ID, name: 'Ryzen' }] })); // populate
  const res = await request(app).get('/api/wishlist').set(auth());
  expect(res.body.ids).toEqual([PRODUCT_ID]);
  expect(res.body.items[0].name).toBe('Ryzen');
});

test('ajoute un produit sans doublon ($addToSet)', async () => {
  User.findById.mockResolvedValueOnce({ _id: 'u1' }).mockReturnValueOnce(mockQuery({ wishlist: [PRODUCT_ID] }));
  Product.findById.mockReturnValue(mockQuery({ _id: PRODUCT_ID }));
  const res = await request(app).post(`/api/wishlist/${PRODUCT_ID}`).set(auth());
  expect(res.status).toBe(201);
  expect(User.updateOne).toHaveBeenCalledWith({ _id: 'u1' }, { $addToSet: { wishlist: PRODUCT_ID } });
  expect(res.body.ids).toEqual([PRODUCT_ID]);
});

test('404 si le produit à ajouter n\'existe pas', async () => {
  User.findById.mockResolvedValueOnce({ _id: 'u1' });
  Product.findById.mockReturnValue(mockQuery(null));
  const res = await request(app).post(`/api/wishlist/${PRODUCT_ID}`).set(auth());
  expect(res.status).toBe(404);
});

test('retire un produit ($pull)', async () => {
  User.findById.mockResolvedValueOnce({ _id: 'u1' }).mockReturnValueOnce(mockQuery({ wishlist: [] }));
  const res = await request(app).delete(`/api/wishlist/${PRODUCT_ID}`).set(auth());
  expect(User.updateOne).toHaveBeenCalledWith({ _id: 'u1' }, { $pull: { wishlist: PRODUCT_ID } });
  expect(res.body.ids).toEqual([]);
});
