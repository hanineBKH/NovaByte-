import { api } from '../lib/api';
import type { AdminOrderRow, AdminStats, Category, OrderStatus, Product } from '../types';

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface NewProduct {
  name: string;
  brand: string;
  description: string;
  price: number;
  stock: number;
  category: Category;
}

export const adminService = {
  stats: async () => (await api.get<AdminStats>('/admin/stats')).data,
  orders: async (params: { status?: OrderStatus; page?: number }) => (await api.get<Paged<AdminOrderRow>>('/admin/orders', { params: { ...params, limit: 12 } })).data,
  setOrderStatus: async (id: string, status: 'shipped' | 'delivered') => (await api.patch(`/admin/orders/${id}/status`, { status })).data,
  products: async (params: { q?: string; page?: number }) => (await api.get<Paged<Product>>('/admin/products', { params: { ...params, limit: 12 } })).data,
  createProduct: async (data: NewProduct) => (await api.post<Product>('/admin/products', data)).data,
  updateProduct: async (id: string, data: Partial<Pick<Product, 'price' | 'stock'>>) => (await api.patch<Product>(`/admin/products/${id}`, data)).data,
  deleteProduct: async (id: string) => void (await api.delete(`/admin/products/${id}`)),
};
