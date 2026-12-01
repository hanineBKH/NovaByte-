import type { Category, Product } from '../types';

const LABELS: Record<string, string> = {
  socket: 'Socket', cores: 'Cœurs', threads: 'Threads', tdp: 'TDP', freq: 'Fréquence', ramType: 'Type de mémoire', formFactor: 'Format', wifi: 'Wi-Fi',
  capacity: 'Capacité', speed: 'Vitesse', length: 'Longueur', vram: 'Mémoire vidéo', memory: 'Type de VRAM', type: 'Type', read: 'Lecture séquentielle',
  wattage: 'Puissance', rating80: 'Certification 80+', modular: 'Modularité', formFactors: 'Formats de carte mère', maxGpu: 'Longueur GPU max.', color: 'Couleur',
  screen: 'Écran', cpu: 'Processeur', ram: 'Mémoire', weight: 'Poids', size: 'Diagonale', resolution: 'Définition', refresh: 'Fréquence', panel: 'Dalle',
  connectivity: 'Connectique', dpi: 'Résolution max.', layout: 'Disposition', battery: 'Autonomie',
};

export const capacityLabel = (mb: number) => (mb >= 1000 ? `${mb / 1000} To` : `${mb} Go`);

function formatValue(category: Category, key: string, value: Product['specs'][string]): string {
  if (Array.isArray(value)) return value.join(' · ');
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (key === 'tdp' || key === 'wattage') return `${value} W`;
  if (key === 'length' || key === 'maxGpu') return `${value} mm`;
  if (key === 'vram') return `${value} Go`;
  if (key === 'speed') return `${value} MT/s`;
  if (key === 'dpi') return `${value} DPI`;
  if (key === 'capacity') return category === 'storage' ? capacityLabel(Number(value)) : `${value} Go`;
  return String(value);
}

/** Lignes du tableau « Caractéristiques » de la fiche produit. */
export function specLines(p: Product): { label: string; value: string }[] {
  return Object.entries(p.specs).map(([key, value]) => ({ label: LABELS[key] ?? key, value: formatValue(p.category, key, value) }));
}

/** Pastilles courtes affichées sur les cartes du catalogue. */
export function chips(p: Product): string[] {
  const s = p.specs as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (p.category) {
    case 'cpu': return [`${s.cores} cœurs`, s.socket];
    case 'motherboard': return [s.socket, s.ramType, s.formFactor];
    case 'ram': return [`${s.capacity} Go`, s.ramType];
    case 'gpu': return [`${s.vram} Go`, `${s.tdp} W`];
    case 'storage': return [s.type, capacityLabel(s.capacity)];
    case 'psu': return [`${s.wattage} W`, s.rating80];
    case 'case': return [(s.formFactors as string[]).join('/'), `GPU ${s.maxGpu} mm`];
    case 'laptop': return [s.ram, s.weight];
    case 'monitor': return [s.size, s.refresh];
    case 'peripheral': return [s.type, s.connectivity];
    default: return [];
  }
}
