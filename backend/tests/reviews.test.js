const request = require('supertest');
const { mockQuery, PRODUCT_ID, tokenFor } = require('./helpers');

jest.mock('../src/models/Product', () => ({ findById: jest.fn(), findOne: jest.fn(), updateOne: jest.fn(), CATEGORIES: ['cpu'] }));
jest.mock('../src/models/Review', () => ({ find: jest.fn(), aggregate: jest.fn(), findOneAndUpdate: jest.fn() }));
jest.mock('../src/models/Order', () => ({ exists: jest.fn() }));
jest.mock('../src/models/User', () => ({ findById: jest.fn() }));

const Product = require('../src/models/Product');
const Review = require('../src/models/Review');
const Order = require('../src/models/Order');
const User = require('../src/models/User');
const app = require('../src/app');

beforeEach(() => {
  jest.clearAllMocks();
  Product.findById.mockReturnValue(mockQuery({ _id: PRODUCT_ID, name: 'Ryzen' }));
});

describe('GET /api/products/:id/reviews', () => {
  test('renvoie les avis et la synthèse (moyenne + répartition)', async () => {
    Review.find.mockReturnValue(mockQuery([{ rating: 5, comment: 'Super produit, rien à dire.' }]));
    Review.aggregate.mockResolvedValue([{ _id: 5, n: 3 }, { _id: 4, n: 1 }]);

    const res = await request(app).get(`/api/products/${PRODUCT_ID}/reviews`);

    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({ count: 4, average: 4.8, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 3 } });
    expect(res.body.items).toHaveLength(1);
  });

  test('404 si le produit n\'existe pas', async () => {
    Product.findById.mockReturnValue(mockQuery(null));
    const res = await request(app).get(`/api/products/${PRODUCT_ID}/reviews`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/products/:id/reviews', () => {
  const body = { rating: 5, title: 'Top', comment: 'Un excellent processeur, très rapide.' };

  test('401 sans connexion', async () => {
    const res = await request(app).post(`/api/products/${PRODUCT_ID}/reviews`).send(body);
    expect(res.status).toBe(401);
  });

  test('enregistre l\'avis, marque l\'achat vérifié et met à jour la note du produit', async () => {
    User.findById.mockResolvedValue({ _id: 'u1', name: 'Camille Durand' });
    Order.exists.mockResolvedValue({ _id: 'o1' });
    Review.findOneAndUpdate.mockResolvedValue({ rating: 5, verified: true });
    Review.aggregate.mockResolvedValue([{ avg: 4.666, n: 3 }]);

    const res = await request(app).post(`/api/products/${PRODUCT_ID}/reviews`).set('Authorization', `Bearer ${tokenFor()}`).send(body);

    expect(res.status).toBe(201);
    expect(Review.findOneAndUpdate).toHaveBeenCalledWith(expect.objectContaining({ user: 'u1' }), expect.objectContaining({ rating: 5, verified: true, authorName: 'Camille Durand' }), expect.any(Object));
    expect(Product.updateOne).toHaveBeenCalledWith({ _id: PRODUCT_ID }, { rating: 4.7, reviews: 3 });
  });

  test('achat non vérifié si aucune commande payée', async () => {
    User.findById.mockResolvedValue({ _id: 'u1', name: 'Camille' });
    Order.exists.mockResolvedValue(null);
    Review.findOneAndUpdate.mockResolvedValue({});
    Review.aggregate.mockResolvedValue([]);
    await request(app).post(`/api/products/${PRODUCT_ID}/reviews`).set('Authorization', `Bearer ${tokenFor()}`).send(body);
    expect(Review.findOneAndUpdate.mock.calls[0][1].verified).toBe(false);
  });

  test('400 si la note ou le commentaire sont invalides', async () => {
    User.findById.mockResolvedValue({ _id: 'u1', name: 'Camille' });
    const res = await request(app).post(`/api/products/${PRODUCT_ID}/reviews`).set('Authorization', `Bearer ${tokenFor()}`).send({ rating: 9, comment: 'court' });
    expect(res.status).toBe(400);
  });
});
