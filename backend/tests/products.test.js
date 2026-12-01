const request = require('supertest');
const { mockQuery } = require('./helpers');

jest.mock('../src/models/Product', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  findOne: jest.fn(),
  countDocuments: jest.fn(),
  aggregate: jest.fn(),
  CATEGORIES: ['cpu', 'motherboard', 'ram', 'gpu', 'storage', 'psu', 'case', 'laptop', 'monitor', 'peripheral'],
}));

const Product = require('../src/models/Product');
const app = require('../src/app');

const sample = { _id: '64b7f0f2a1b2c3d4e5f60718', name: 'AMD Ryzen 7 7800X3D', slug: 'amd-ryzen-7-7800x3d', price: 399, stock: 14, category: 'cpu' };

beforeEach(() => jest.clearAllMocks());

describe('GET /api/products', () => {
  test('renvoie la liste paginée', async () => {
    const query = mockQuery([sample]);
    Product.find.mockReturnValue(query);
    Product.countDocuments.mockResolvedValue(25);

    const res = await request(app).get('/api/products?page=2&limit=12');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 25, page: 2, pages: 3 });
    expect(res.body.items).toHaveLength(1);
    expect(query.skip).toHaveBeenCalledWith(12);
    expect(query.limit).toHaveBeenCalledWith(12);
  });

  test('construit le filtre depuis les paramètres (catégorie, prix, stock, recherche)', async () => {
    Product.find.mockReturnValue(mockQuery([]));
    Product.countDocuments.mockResolvedValue(0);

    await request(app).get('/api/products?category=gpu&minPrice=100&maxPrice=700&inStock=true&q=rtx&sort=price_asc');

    const filter = Product.find.mock.calls[0][0];
    expect(filter.category).toBe('gpu');
    expect(filter.price).toEqual({ $gte: 100, $lte: 700 });
    expect(filter.stock).toEqual({ $gt: 0 });
    expect(filter.$or).toHaveLength(2);
    expect(Product.find.mock.results[0].value.sort).toHaveBeenCalledWith({ price: 1 });
  });

  test('rejette une catégorie inconnue (400)', async () => {
    const res = await request(app).get('/api/products?category=banane');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Données invalides');
  });
});

describe('GET /api/products/:idOrSlug', () => {
  test('trouve un produit par slug', async () => {
    Product.findOne.mockReturnValue(mockQuery(sample));
    const res = await request(app).get('/api/products/amd-ryzen-7-7800x3d');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('AMD Ryzen 7 7800X3D');
    expect(Product.findOne).toHaveBeenCalledWith({ slug: 'amd-ryzen-7-7800x3d' });
  });

  test('trouve un produit par identifiant', async () => {
    Product.findById.mockReturnValue(mockQuery(sample));
    const res = await request(app).get(`/api/products/${sample._id}`);
    expect(res.status).toBe(200);
    expect(Product.findById).toHaveBeenCalledWith(sample._id);
  });

  test('404 si le produit n\'existe pas', async () => {
    Product.findOne.mockReturnValue(mockQuery(null));
    const res = await request(app).get('/api/products/inconnu');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/products/categories', () => {
  test('compte les produits par catégorie', async () => {
    Product.aggregate.mockResolvedValue([{ _id: 'cpu', count: 4 }]);
    const res = await request(app).get('/api/products/categories');
    expect(res.body).toEqual([{ category: 'cpu', count: 4 }]);
  });
});
