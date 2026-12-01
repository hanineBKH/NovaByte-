import type { Cart, Product } from '../types';

export const makeProduct = (over: Partial<Product> = {}): Product => ({
  _id: 'p1', name: 'AMD Ryzen 7 7800X3D', slug: 'amd-ryzen-7-7800x3d', brand: 'AMD', description: 'Processeur gaming',
  price: 399, category: 'cpu', stock: 10, accent: '#e8553d', rating: 4.9, reviews: 612,
  specs: { socket: 'AM5', cores: 8, tdp: 120 }, ...over,
});

export const makeCart = (over: Partial<Cart> = {}): Cart => ({
  cartId: 'c1', count: 2, subtotal: 100, discount: 0, coupon: null, shipping: 6.9, total: 106.9, freeShippingThreshold: 150,
  items: [{ product: { _id: 'p1', name: 'Samsung 990 PRO', slug: 's', brand: 'Samsung', category: 'storage', price: 50, stock: 5, accent: '#60a5fa' }, quantity: 2, lineTotal: 100 }],
  ...over,
});
