const request = require('supertest');
const { mockQuery, PRODUCT_ID, tokenFor } = require('./helpers');

jest.mock('../src/models/Product', () => ({ find: jest.fn(), findByIdAndUpdate: jest.fn(), findByIdAndDelete: jest.fn(), create: jest.fn(), countDocuments: jest.fn(), CATEGORIES: ['cpu', 'gpu'] }));
jest.mock('../src/models/Order', () => ({ find: jest.fn(), findById: jest.fn(), aggregate: jest.fn(), countDocuments: jest.fn() }));
jest.mock('../src/models/User', () => ({ findById: jest.fn(), countDocuments: jest.fn() }));

const Product = require('../src/models/Product');
const Order = require('../src/models/Order');
const User = require('../src/models/User');
const app = require('../src/app');

const asAdmin = () => {
  User.findById.mockResolvedValue({ _id: 'a1', role: 'admin', name: 'Admin' });
  return { Authorization: `Bearer ${tokenFor('a1')}` };
};

beforeEach(() => jest.clearAllMocks());

describe('contrôle d\'accès', () => {
  test('401 sans connexion', async () => {
    expect((await request(app).get('/api/admin/stats')).status).toBe(401);
  });

  test('403 pour un client ordinaire', async () => {
    User.findById.mockResolvedValue({ _id: 'c1', role: 'customer' });
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${tokenFor('c1')}`);
    expect(res.status).toBe(403);
  });
});

describe('GET /api/admin/stats', () => {
  test('agrège chiffre d\'affaires, panier moyen et ventes par jour', async () => {
    const today = new Date().toISOString().slice(0, 10);
    Order.aggregate
      .mockResolvedValueOnce([{ revenue: 1000, orders: 4 }]) // totaux
      .mockResolvedValueOnce([{ _id: today, revenue: 250, orders: 1 }]) // par jour
      .mockResolvedValueOnce([{ _id: 'paid', count: 3 }, { _id: 'shipped', count: 1 }]) // statuts
      .mockResolvedValueOnce([{ _id: 'p1', name: 'Ryzen', quantity: 3, revenue: 1197 }]); // top
    Product.find.mockReturnValue(mockQuery([{ name: 'RTX', stock: 1 }]));
    User.countDocuments.mockResolvedValue(6);
    Product.countDocuments.mockResolvedValue(67);

    const res = await request(app).get('/api/admin/stats').set(asAdmin());

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ revenue: 1000, orders: 4, averageBasket: 250, customers: 6, products: 67, statuses: { paid: 3, shipped: 1 } });
    expect(res.body.days).toHaveLength(14);
    expect(res.body.days.at(-1)).toMatchObject({ date: today, revenue: 250 });
    expect(res.body.topProducts[0].name).toBe('Ryzen');
    expect(res.body.lowStock).toHaveLength(1);
  });
});

describe('commandes', () => {
  test('liste paginée sans exposer les adresses complètes', async () => {
    Order.find.mockReturnValue(mockQuery([{ _id: 'o1', status: 'paid', total: 99, items: [{ quantity: 2 }], customer: { name: 'Camille', email: 'c@e.fr', city: 'Lyon', address: 'secret' }, createdAt: new Date() }]));
    Order.countDocuments.mockResolvedValue(1);
    const res = await request(app).get('/api/admin/orders?status=paid').set(asAdmin());
    expect(Order.find).toHaveBeenCalledWith({ status: 'paid' });
    expect(res.body.items[0]).toMatchObject({ itemCount: 2, customer: { name: 'Camille', city: 'Lyon' } });
    expect(JSON.stringify(res.body)).not.toMatch(/secret/);
  });

  test('fait avancer une commande payée vers « expédiée »', async () => {
    const order = { _id: 'o1', status: 'paid', save: jest.fn() };
    Order.findById.mockResolvedValue(order);
    const res = await request(app).patch('/api/admin/orders/o1/status').set(asAdmin()).send({ status: 'shipped' });
    expect(res.status).toBe(200);
    expect(order.status).toBe('shipped');
    expect(order.save).toHaveBeenCalled();
  });

  test('refuse une transition impossible (paid → delivered)', async () => {
    Order.findById.mockResolvedValue({ _id: 'o1', status: 'paid', save: jest.fn() });
    const res = await request(app).patch('/api/admin/orders/o1/status').set(asAdmin()).send({ status: 'delivered' });
    expect(res.status).toBe(409);
  });

  test('404 pour une commande inconnue', async () => {
    Order.findById.mockResolvedValue(null);
    const res = await request(app).patch('/api/admin/orders/zz/status').set(asAdmin()).send({ status: 'shipped' });
    expect(res.status).toBe(404);
  });
});

describe('produits', () => {
  const valid = { name: 'Nouvelle carte graphique', brand: 'ACME', description: 'Une très bonne carte graphique de test.', price: 499, category: 'gpu', stock: 5 };

  test('crée un produit avec un slug généré', async () => {
    Product.create.mockImplementation(async (d) => ({ _id: 'n1', ...d }));
    const res = await request(app).post('/api/admin/products').set(asAdmin()).send(valid);
    expect(res.status).toBe(201);
    expect(res.body.slug).toMatch(/^nouvelle-carte-graphique-/);
  });

  test('400 si le prix est négatif ou la catégorie inconnue', async () => {
    const res = await request(app).post('/api/admin/products').set(asAdmin()).send({ ...valid, price: -5, category: 'banane' });
    expect(res.status).toBe(400);
  });

  test('modifie le prix et le stock', async () => {
    Product.findByIdAndUpdate.mockReturnValue(mockQuery({ _id: PRODUCT_ID, price: 450, stock: 9 }));
    const res = await request(app).patch(`/api/admin/products/${PRODUCT_ID}`).set(asAdmin()).send({ price: 450, stock: 9 });
    expect(res.body).toMatchObject({ price: 450, stock: 9 });
    expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(PRODUCT_ID, { price: 450, stock: 9 }, { new: true, runValidators: true });
  });

  test('supprime un produit (204) ou 404', async () => {
    Product.findByIdAndDelete.mockResolvedValueOnce({ _id: PRODUCT_ID }).mockResolvedValueOnce(null);
    expect((await request(app).delete(`/api/admin/products/${PRODUCT_ID}`).set(asAdmin())).status).toBe(204);
    expect((await request(app).delete(`/api/admin/products/${PRODUCT_ID}`).set(asAdmin())).status).toBe(404);
  });
});
