import { api } from '../lib/api';
import type { Cart } from '../types';

export const cartService = {
  get: async (cartId: string) => (await api.get<Cart>(`/cart/${cartId}`)).data,
  add: async (cartId: string, productId: string, quantity = 1) => (await api.post<Cart>(`/cart/${cartId}/items`, { productId, quantity })).data,
  update: async (cartId: string, productId: string, quantity: number) => (await api.patch<Cart>(`/cart/${cartId}/items/${productId}`, { quantity })).data,
  applyCoupon: async (cartId: string, code: string) => (await api.post<Cart>(`/cart/${cartId}/coupon`, { code })).data,
  removeCoupon: async (cartId: string) => (await api.delete<Cart>(`/cart/${cartId}/coupon`)).data,
  remove: async (cartId: string, productId: string) => (await api.delete<Cart>(`/cart/${cartId}/items/${productId}`)).data,
};
