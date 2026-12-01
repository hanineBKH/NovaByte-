import axios, { AxiosError } from 'axios';
import { API_URL } from './env';

export const TOKEN_KEY = 'novabyte.token';

export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// Ajoute le JWT à chaque requête quand l'utilisateur est connecté
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Transforme n'importe quelle erreur (Axios, réseau, inconnue) en message lisible pour l'utilisateur. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ message?: string; details?: { message: string }[] }>;
    if (err.response) {
      const details = err.response.data?.details;
      if (details?.length) return details.map((d) => d.message).join(' · ');
      return err.response.data?.message ?? `Erreur ${err.response.status}`;
    }
    return 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.';
  }
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}
