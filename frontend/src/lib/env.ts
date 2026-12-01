// Seul fichier qui lit import.meta.env (Vite). Il est remplacé par un mock pendant les tests Jest.
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';
export const STRIPE_PUBLISHABLE_KEY: string = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '';
