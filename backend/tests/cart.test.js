const request = require('supertest');
const { mockQuery, PRODUCT_ID, CART_ID } = require('./helpers');

jest.mock('../src/models/Product', () => ({ findById: jest.fn(), CATEGORIES: ['cpu'] }));
jest.mock('../src/models/Cart', () => ({ findOne: jest.fn(), create: jest.fn(), deleteOne: jest.fn() }));

const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const app = require('../src/app');

const product = { _id: PRODUCT_ID, name: 'Samsung 990 PRO', slug: 'samsung-990-pro', brand: 'Samsung', category: 'storage', price: 100, stock: 5, image: '', accent: '#60a5fa' };

// Faux document Mongoose : save/populate simulés, items modifiables
const makeCart = (items = []) => ({
  cartId: CART_ID,
  items,
  save: jest.fn().mockResolvedValue(undefined),
  populate: jest.fn().mockImplementation(function () {
    this.items.forEach((i) => { if (typeof i.product === 'string') i.product = { ...product }; });
    return Promise.resolve(this);
  }),
});

beforeEach(() => jest.clearAllMocks());

describe('GET /api/cart/:cartId', () => {
  test('renvoie un panier vide quand il n\'existe pas encore', async () => {
    Cart.findOne.mockReturnValue(mockQuery(null));
    const res = await request(app).get(`/api/cart/${CART_ID}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ items: [], count: 0, total: 0 });
  });

  test('calcule sous-total, livraison et total', async () => {
    Cart.findOne.mockReturnValue(mockQuery(makeCart([{ product, quantity: 1 }])));
    const res = await request(app).get(`/api/cart/${CART_ID}`);
    expect(res.body).toMatchObject({ count: 1, subtotal: 100, shipping: 6.9, total: 106.9 });
  });

  test('refuse un cartId qui n\'est pas un UUID', async () => {
    const res = await request(app).get('/api/cart/pas-un-uuid');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/cart/:cartId/items', () => {
  test('crée le panier et ajoute le produit', async () => {
    Product.findById.mockReturnValue(mockQuery(product));
    Cart.findOne.mockResolvedValue(null);
    const cart = makeCart();
    Cart.create.mockResolvedValue(cart);

    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 2 });

    expect(res.status).toBe(201);
    expect(cart.save).toHaveBeenCalled();
    expect(res.body.count).toBe(2);
    expect(res.body.items[0].lineTotal).toBe(200);
  });

  test('cumule la quantité d\'une ligne existante', async () => {
    Product.findById.mockReturnValue(mockQuery(product));
    Cart.findOne.mockResolvedValue(makeCart([{ product: PRODUCT_ID, quantity: 2 }]));
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 1 });
    expect(res.body.count).toBe(3);
  });

  test('409 si la quantité dépasse le stock', async () => {
    Product.findById.mockReturnValue(mockQuery(product));
    Cart.findOne.mockResolvedValue(makeCart([{ product: PRODUCT_ID, quantity: 5 }]));
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 1 });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/Stock insuffisant/);
  });

  test('409 si le produit est en rupture', async () => {
    Product.findById.mockReturnValue(mockQuery({ ...product, stock: 0 }));
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID });
    expect(res.status).toBe(409);
  });

  test('404 si le produit n\'existe pas', async () => {
    Product.findById.mockReturnValue(mockQuery(null));
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID });
    expect(res.status).toBe(404);
  });

  test('400 si la quantité est invalide', async () => {
    const res = await request(app).post(`/api/cart/${CART_ID}/items`).send({ productId: PRODUCT_ID, quantity: 0 });
    expect(res.status).toBe(400);
  });
});

describe('PATCH / DELETE lignes du panier', () => {
  test('modifie la quantité', async () => {
    Cart.findOne.mockResolvedValue(makeCart([{ product: PRODUCT_ID, quantity: 1 }]));
    Product.findById.mockReturnValue(mockQuery(product));
    const res = await request(app).patch(`/api/cart/${CART_ID}/items/${PRODUCT_ID}`).send({ quantity: 4 });
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(4);
  });

  test('404 si la ligne n\'est pas dans le panier', async () => {
    Cart.findOne.mockResolvedValue(makeCart([]));
    const res = await request(app).patch(`/api/cart/${CART_ID}/items/${PRODUCT_ID}`).send({ quantity: 2 });
    expect(res.status).toBe(404);
  });

  test('supprime une ligne', async () => {
    Cart.findOne.mockResolvedValue(makeCart([{ product: PRODUCT_ID, quantity: 3 }]));
    const res = await request(app).delete(`/api/cart/${CART_ID}/items/${PRODUCT_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
  });

  test('vide le panier', async () => {
    Cart.deleteOne.mockResolvedValue({});
    const res = await request(app).delete(`/api/cart/${CART_ID}`);
    expect(Cart.deleteOne).toHaveBeenCalledWith({ cartId: CART_ID });
    expect(res.body.count).toBe(0);
  });
});
