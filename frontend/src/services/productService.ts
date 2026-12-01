import { api } from '../lib/api';
import type { Category, Product, ProductPage, ProductQuery } from '../types';

export const productService = {
  async list(query: ProductQuery = {}): Promise<ProductPage> {
    const params = {
      ...query,
      inStock: query.inStock ? 'true' : undefined,
      featured: query.featured ? 'true' : undefined,
    };
    const { data } = await api.get<ProductPage>('/products', { params });
    return data;
  },

  async get(idOrSlug: string): Promise<Product> {
    const { data } = await api.get<Product>(`/products/${idOrSlug}`);
    return data;
  },

  async categories(): Promise<{ category: Category; count: number }[]> {
    const { data } = await api.get('/products/categories');
    return data;
  },
};
