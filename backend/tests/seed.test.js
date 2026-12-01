// Vérifie que TOUT le jeu de données du seed respecte les schémas Mongoose (sans base de données)
const { buildDataset } = require('../src/seed/dataset');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
const Review = require('../src/models/Review');
const Order = require('../src/models/Order');
const Coupon = require('../src/models/Coupon');

let data;
beforeAll(async () => {
  data = await buildDataset();
});

const invalid = (Model, docs) => docs.map((d) => new Model(d).validateSync()).filter(Boolean);

describe('jeu de données du seed', () => {
  test('contient un catalogue complet sur les 10 rayons', () => {
    expect(data.products.length).toBeGreaterThanOrEqual(60);
    expect(new Set(data.products.map((p) => p.category)).size).toBe(10);
    expect(new Set(data.products.map((p) => p.slug)).size).toBe(data.products.length);
  });

  test.each([
    ['produits', () => invalid(Product, data.products)],
    ['comptes', () => invalid(User, data.users)],
    ['avis', () => invalid(Review, data.reviews)],
    ['commandes', () => invalid(Order, data.orders)],
    ['codes promo', () => invalid(Coupon, data.coupons)],
  ])('les %s respectent leur schéma', (_, check) => {
    expect(check()).toEqual([]);
  });

  test('un seul avis par client et par produit', () => {
    const keys = data.reviews.map((r) => `${r.product}-${r.user}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test('les commandes référencent des produits existants et des totaux cohérents', () => {
    const ids = new Set(data.products.map((p) => String(p._id)));
    data.orders.forEach((o) => {
      o.items.forEach((i) => expect(ids.has(String(i.product))).toBe(true));
      expect(o.total).toBeCloseTo(o.subtotal - o.discount + o.shipping, 2);
    });
  });

  test('fournit un administrateur et des clients, avec des mots de passe hachés', () => {
    expect(data.users.filter((u) => u.role === 'admin')).toHaveLength(1);
    expect(data.users.every((u) => u.password.startsWith('$2'))).toBe(true);
  });

  test('couvre tous les statuts de commande utiles à la démonstration', () => {
    const statuses = new Set(data.orders.map((o) => o.status));
    ['paid', 'shipped', 'delivered'].forEach((s) => expect(statuses.has(s)).toBe(true));
  });
});
