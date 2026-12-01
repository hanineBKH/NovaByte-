import { api } from '../lib/api';
import type { User } from '../types';

interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  register: async (name: string, email: string, password: string) => (await api.post<AuthResponse>('/auth/register', { name, email, password })).data,
  login: async (email: string, password: string) => (await api.post<AuthResponse>('/auth/login', { email, password })).data,
  me: async () => (await api.get<{ user: User }>('/auth/me')).data.user,
};
