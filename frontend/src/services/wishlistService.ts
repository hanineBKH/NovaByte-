import { api } from '../lib/api';
import type { Product } from '../types';

export const wishlistService = {
  list: async () => (await api.get<{ items: Product[]; ids: string[] }>('/wishlist')).data,
  add: async (productId: string) => (await api.post<{ ids: string[] }>(`/wishlist/${productId}`)).data.ids,
  remove: async (productId: string) => (await api.delete<{ ids: string[] }>(`/wishlist/${productId}`)).data.ids,
};
