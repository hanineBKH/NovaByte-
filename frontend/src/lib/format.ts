const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
export const formatPrice = (n: number): string => eur.format(n).replace(/\u202f/g, '\u00a0');

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export const shortId = (id: string): string => id.slice(-8).toUpperCase();
