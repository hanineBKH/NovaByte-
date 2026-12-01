import { api } from '../lib/api';
import type { Review, ReviewSummary } from '../types';

export const reviewService = {
  list: async (idOrSlug: string) => (await api.get<{ items: Review[]; summary: ReviewSummary }>(`/products/${idOrSlug}/reviews`)).data,
  create: async (idOrSlug: string, data: { rating: number; title: string; comment: string }) => (await api.post<Review>(`/products/${idOrSlug}/reviews`, data)).data,
};
