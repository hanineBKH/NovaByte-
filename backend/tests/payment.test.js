const request = require('supertest');
const { mockQuery, PRODUCT_ID, CART_ID } = require('./helpers');

jest.mock('../src/models/Product', () => ({ updateOne: jest.fn(), CATEGORIES: ['cpu'] }));
jest.mock('../src/models/Cart', () => ({ findOne: jest.fn(), deleteOne: jest.fn() }));
jest.mock('../src/models/Order', () => ({ create: jest.fn(), findOneAndUpdate: jest.fn(), updateOne: jest.fn(), findById: jest.fn(), find: jest.fn() }));
// Stripe est entièrement simulé : aucun appel réseau pendant les tests
jest.mock('../src/config/stripe', () => ({ paymentIntents: { create: jest.fn() }, webhooks: { constructEvent: jest.fn() } }));

const stripe = require('../src/config/stripe');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const app = require('../src/app');

const customer = { name: 'Camille Durand', email: 'camille@example.com', address: '12 rue des Lilas', city: 'Lyon', postalCode: '69003' };
const cartDoc = (stock = 10) => ({ cartId: CART_ID, items: [{ product: { _id: PRODUCT_ID, name: 'Samsung 990 PRO', price: 100, stock, category: 'storage' }, quantity: 2 }] });

beforeEach(() => jest.clearAllMocks());

describe('POST /api/orders/checkout', () => {
  test('crée une commande "pending" et un PaymentIntent au bon montant', async () => {
    Cart.findOne.mockReturnValue(mockQuery(cartDoc()));
    const order = { _id: 'abc123', save: jest.fn() };
    Order.create.mockResolvedValue(order);
    stripe.paymentIntents.create.mockResolvedValue({ id: 'pi_123', client_secret: 'pi_123_secret_xyz' });

    const res = await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ orderId: 'abc123', clientSecret: 'pi_123_secret_xyz', amount: 200 });
    // 2 x 100 € = 200 € (livraison offerte) -> 20000 centimes
    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(expect.objectContaining({ amount: 20000, currency: 'eur', metadata: { orderId: 'abc123', cartId: CART_ID } }));
    expect(Order.create).toHaveBeenCalledWith(expect.objectContaining({ status: 'pending', total: 200 }));
    expect(order.paymentIntentId).toBe('pi_123');
  });

  test('ignore tout prix envoyé par le client', async () => {
    Cart.findOne.mockReturnValue(mockQuery(cartDoc()));
    Order.create.mockResolvedValue({ _id: 'o1', save: jest.fn() });
    stripe.paymentIntents.create.mockResolvedValue({ id: 'pi_1', client_secret: 's' });

    await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer, total: 1, amount: 1 });
    expect(stripe.paymentIntents.create.mock.calls[0][0].amount).toBe(20000);
  });

  test('400 si le panier est vide', async () => {
    Cart.findOne.mockReturnValue(mockQuery(null));
    const res = await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer });
    expect(res.status).toBe(400);
    expect(stripe.paymentIntents.create).not.toHaveBeenCalled();
  });

  test('409 si le stock est devenu insuffisant', async () => {
    Cart.findOne.mockReturnValue(mockQuery(cartDoc(1)));
    const res = await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer });
    expect(res.status).toBe(409);
  });

  test('400 si l\'e-mail est invalide', async () => {
    const res = await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer: { ...customer, email: 'nope' } });
    expect(res.status).toBe(400);
  });

  test('502 et commande "failed" si Stripe est indisponible', async () => {
    Cart.findOne.mockReturnValue(mockQuery(cartDoc()));
    const order = { _id: 'o2', save: jest.fn() };
    Order.create.mockResolvedValue(order);
    stripe.paymentIntents.create.mockRejectedValue(new Error('network'));

    const res = await request(app).post('/api/orders/checkout').send({ cartId: CART_ID, customer });
    expect(res.status).toBe(502);
    expect(order.status).toBe('failed');
  });
});

describe('POST /api/webhooks/stripe', () => {
  const send = () => request(app).post('/api/webhooks/stripe').set('stripe-signature', 't=1,v1=abc').set('Content-Type', 'application/json').send('{"id":"evt_1"}');

  test('400 si la signature est invalide', async () => {
    stripe.webhooks.constructEvent.mockImplementation(() => { throw new Error('Signature invalide'); });
    const res = await send();
    expect(res.status).toBe(400);
    expect(Order.findOneAndUpdate).not.toHaveBeenCalled();
  });

  test('payment_intent.succeeded : commande payée, stock décrémenté, panier supprimé', async () => {
    stripe.webhooks.constructEvent.mockReturnValue({ type: 'payment_intent.succeeded', data: { object: { metadata: { orderId: 'o1', cartId: CART_ID } } } });
    Order.findOneAndUpdate.mockResolvedValue({ items: [{ product: PRODUCT_ID, quantity: 2 }] });

    const res = await send();

    expect(res.status).toBe(200);
    expect(Order.findOneAndUpdate).toHaveBeenCalledWith({ _id: 'o1', status: 'pending' }, expect.objectContaining({ status: 'paid' }), { new: true });
    expect(Product.updateOne).toHaveBeenCalledWith({ _id: PRODUCT_ID, stock: { $gte: 2 } }, { $inc: { stock: -2 } });
    expect(Cart.deleteOne).toHaveBeenCalledWith({ cartId: CART_ID });
  });

  test('idempotent : un webhook rejoué ne décrémente pas deux fois', async () => {
    stripe.webhooks.constructEvent.mockReturnValue({ type: 'payment_intent.succeeded', data: { object: { metadata: { orderId: 'o1', cartId: CART_ID } } } });
    Order.findOneAndUpdate.mockResolvedValue(null); // déjà "paid"

    const res = await send();
    expect(res.status).toBe(200);
    expect(Product.updateOne).not.toHaveBeenCalled();
  });

  test('payment_intent.payment_failed : commande marquée "failed"', async () => {
    stripe.webhooks.constructEvent.mockReturnValue({ type: 'payment_intent.payment_failed', data: { object: { metadata: { orderId: 'o9' } } } });
    await send();
    expect(Order.updateOne).toHaveBeenCalledWith({ _id: 'o9', status: 'pending' }, { status: 'failed' });
  });
});

describe('GET /api/orders/:id', () => {
  test('renvoie le statut de la commande', async () => {
    Order.findById.mockReturnValue(mockQuery({ _id: 'o1', status: 'paid', items: [], subtotal: 200, shipping: 0, total: 200, customer: { name: 'Camille', city: 'Lyon' } }));
    const res = await request(app).get('/api/orders/o1');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('paid');
    expect(res.body.customer).toEqual({ name: 'Camille', city: 'Lyon' }); // pas d'e-mail ni d'adresse complète
  });

  test('404 si inconnue', async () => {
    Order.findById.mockReturnValue(mockQuery(null));
    const res = await request(app).get('/api/orders/zzz');
    expect(res.status).toBe(404);
  });
});
