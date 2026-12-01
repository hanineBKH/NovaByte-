const request = require('supertest');
const { mockQuery, PRODUCT_ID, CART_ID } = require('./helpers');

jest.mock('../src/models/Product', () => ({ findById: jest.fn(), CATEGORIES: ['cpu'] }));
jest.mock('../src/models/Cart', () => ({ findOne: jest.fn(), create: jest.fn(), deleteOne: jest.fn() }));
jest.mock('../src/models/Coupon', () => ({ findOne: jest.fn(), updateOne: jest.fn() }));

const Cart = require('../src/models/Cart');
const Coupon = require('../src/models/Coupon');
const app = require('../src/app');

const product = { _id: PRODUCT_ID, name: 'Samsung 990 PRO', slug: 's', brand: 'Samsung', category: 'storage', price: 100, stock: 5, accent: '#60a5fa' };
const makeCart = (couponCode = '') => ({
  cartId: CART_ID,
  couponCode,
  items: [{ product, quantity: 2 }],
  save: jest.fn().mockResolvedValue(undefined),
  populate: jest.fn().mockResolvedValue(undefined),
});
const coupon = (over = {}) => ({ code: 'BIENVENUE10', type: 'percent', value: 10, minSubtotal: 0, usageLimit: 0, usedCount: 0, description: '10 %', ...over });

beforeEach(() => jest.clearAllMocks());

describe('POST /api/cart/:cartId/coupon', () => {
  test('applique un code valide et recalcule le total', async () => {
    const cart = makeCart();
    Cart.findOne.mockResolvedValue(cart);
    Coupon.findOne.mockResolvedValue(coupon());

    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'bienvenue10' });

    expect(res.status).toBe(200);
    expect(Coupon.findOne).toHaveBeenCalledWith({ code: 'BIENVENUE10', active: true }); // normalisé en majuscules
    expect(cart.couponCode).toBe('BIENVENUE10');
    expect(res.body).toMatchObject({ subtotal: 200, discount: 20, shipping: 0, total: 180, coupon: { code: 'BIENVENUE10' } });
  });

  test('404 pour un code inconnu', async () => {
    Cart.findOne.mockResolvedValue(makeCart());
    Coupon.findOne.mockResolvedValue(null);
    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'NOPE' });
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/inconnu/);
  });

  test('400 pour un code expiré', async () => {
    Cart.findOne.mockResolvedValue(makeCart());
    Coupon.findOne.mockResolvedValue(coupon({ expiresAt: new Date('2020-01-01') }));
    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'EXPIRE' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/expiré/);
  });

  test('400 si le minimum d\'achat n\'est pas atteint', async () => {
    Cart.findOne.mockResolvedValue(makeCart());
    Coupon.findOne.mockResolvedValue(coupon({ code: 'RENTREE20', minSubtotal: 300 }));
    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'RENTREE20' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/300/);
  });

  test('400 si le code est épuisé', async () => {
    Cart.findOne.mockResolvedValue(makeCart());
    Coupon.findOne.mockResolvedValue(coupon({ usageLimit: 5, usedCount: 5 }));
    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'BIENVENUE10' });
    expect(res.status).toBe(400);
  });

  test('400 si le panier est vide', async () => {
    Cart.findOne.mockResolvedValue({ ...makeCart(), items: [] });
    const res = await request(app).post(`/api/cart/${CART_ID}/coupon`).send({ code: 'BIENVENUE10' });
    expect(res.status).toBe(400);
  });
});

describe('panier avec un code déjà enregistré', () => {
  test('GET applique la remise', async () => {
    Cart.findOne.mockReturnValue(mockQuery(makeCart('BIENVENUE10')));
    Coupon.findOne.mockResolvedValue(coupon());
    const res = await request(app).get(`/api/cart/${CART_ID}`);
    expect(res.body.discount).toBe(20);
  });

  test('GET signale un code devenu invalide sans bloquer le panier', async () => {
    Cart.findOne.mockReturnValue(mockQuery(makeCart('EXPIRE')));
    Coupon.findOne.mockResolvedValue(coupon({ expiresAt: new Date('2020-01-01') }));
    const res = await request(app).get(`/api/cart/${CART_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.discount).toBe(0);
    expect(res.body.couponWarning).toMatch(/expiré/);
  });

  test('DELETE retire le code', async () => {
    const cart = makeCart('BIENVENUE10');
    Cart.findOne.mockResolvedValue(cart);
    const res = await request(app).delete(`/api/cart/${CART_ID}/coupon`);
    expect(cart.couponCode).toBe('');
    expect(res.body.discount).toBe(0);
  });
});
