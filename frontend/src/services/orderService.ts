import { api } from '../lib/api';
import type { Customer, Order } from '../types';

export interface CheckoutResult {
  orderId: string;
  clientSecret: string;
  amount: number;
}

export const orderService = {
  checkout: async (cartId: string, customer: Customer) => (await api.post<CheckoutResult>('/orders/checkout', { cartId, customer })).data,
  get: async (id: string) => (await api.get<Order>(`/orders/${id}`)).data,
  mine: async () => (await api.get<Order[]>('/orders/mine')).data,
};
