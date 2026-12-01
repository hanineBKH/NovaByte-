import type { Product } from '../types';

export type SlotKey = 'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage' | 'psu' | 'case';
export type Build = Partial<Record<SlotKey, Product>>;

export const SLOTS: { key: SlotKey; label: string; hint: string }[] = [
  { key: 'cpu', label: 'Processeur', hint: 'Le cerveau de la machine' },
  { key: 'motherboard', label: 'Carte mère', hint: 'Doit correspondre au socket du processeur' },
  { key: 'ram', label: 'Mémoire', hint: 'DDR4 ou DDR5 selon la carte mère' },
  { key: 'gpu', label: 'Carte graphique', hint: 'Elle doit entrer dans le boîtier' },
  { key: 'storage', label: 'Stockage', hint: 'SSD NVMe ou disque dur' },
  { key: 'psu', label: 'Alimentation', hint: 'Dimensionnée selon la consommation estimée' },
  { key: 'case', label: 'Boîtier', hint: 'Format de carte mère et longueur de GPU' },
];

export interface Verdict {
  ok: boolean;
  reason?: string;
}

const str = (p: Product | undefined, key: string) => (p ? String(p.specs[key] ?? '') : '');
const num = (p: Product | undefined, key: string) => (p ? Number(p.specs[key] ?? 0) : 0);
const formats = (p: Product | undefined) => (p && Array.isArray(p.specs.formFactors) ? (p.specs.formFactors as string[]) : []);

/**
 * Vérifie si `candidate` est compatible avec les AUTRES pièces déjà choisies.
 * Fonction pure : facile à tester et réutilisable (liste des choix + synthèse).
 */
export function checkCandidate(build: Build, candidate: Product, slot: SlotKey): Verdict {
  const { cpu, motherboard: mb, ram, gpu, case: pcCase } = build;

  switch (slot) {
    case 'cpu':
      if (mb && str(mb, 'socket') !== str(candidate, 'socket')) return { ok: false, reason: `Socket ${str(candidate, 'socket')} ≠ ${str(mb, 'socket')} (carte mère)` };
      return { ok: true };
    case 'motherboard':
      if (cpu && str(cpu, 'socket') !== str(candidate, 'socket')) return { ok: false, reason: `Socket ${str(candidate, 'socket')} ≠ ${str(cpu, 'socket')} (processeur)` };
      if (ram && str(ram, 'ramType') !== str(candidate, 'ramType')) return { ok: false, reason: `${str(candidate, 'ramType')} ≠ ${str(ram, 'ramType')} (mémoire)` };
      if (pcCase && !formats(pcCase).includes(str(candidate, 'formFactor'))) return { ok: false, reason: `Format ${str(candidate, 'formFactor')} non accepté par le boîtier` };
      return { ok: true };
    case 'ram':
      if (mb && str(mb, 'ramType') !== str(candidate, 'ramType')) return { ok: false, reason: `${str(candidate, 'ramType')} ≠ ${str(mb, 'ramType')} (carte mère)` };
      return { ok: true };
    case 'gpu':
      if (pcCase && num(candidate, 'length') > num(pcCase, 'maxGpu')) return { ok: false, reason: `${num(candidate, 'length')} mm > ${num(pcCase, 'maxGpu')} mm max. du boîtier` };
      return { ok: true };
    case 'case':
      if (mb && !formats(candidate).includes(str(mb, 'formFactor'))) return { ok: false, reason: `N'accepte pas le format ${str(mb, 'formFactor')}` };
      if (gpu && num(gpu, 'length') > num(candidate, 'maxGpu')) return { ok: false, reason: `Carte graphique trop longue (${num(gpu, 'length')} mm > ${num(candidate, 'maxGpu')} mm)` };
      return { ok: true };
    default:
      return { ok: true };
  }
}

/** Consommation estimée en watts : CPU + GPU + 100 W pour le reste (carte mère, RAM, SSD, ventilateurs). */
export const estimatePower = (build: Build): number => num(build.cpu, 'tdp') + num(build.gpu, 'tdp') + 100;

/** Puissance d'alimentation recommandée : +30 % de marge, arrondie aux 50 W supérieurs. */
export const recommendedWattage = (build: Build): number => Math.ceil((estimatePower(build) * 1.3) / 50) * 50;

export interface Message {
  level: 'ok' | 'warn' | 'error';
  text: string;
}

export interface Analysis {
  messages: Message[];
  power: number;
  recommended: number;
  total: number;
  complete: boolean;
  compatible: boolean;
  missing: string[];
}

export function analyzeBuild(build: Build): Analysis {
  const messages: Message[] = [];
  const { cpu, motherboard: mb, ram, gpu, psu, case: pcCase } = build;

  if (cpu && mb) {
    const ok = str(cpu, 'socket') === str(mb, 'socket');
    messages.push({ level: ok ? 'ok' : 'error', text: ok ? `Socket ${str(cpu, 'socket')} : processeur et carte mère compatibles` : `Socket incompatible : ${str(cpu, 'socket')} (processeur) ≠ ${str(mb, 'socket')} (carte mère)` });
  }
  if (mb && ram) {
    const ok = str(mb, 'ramType') === str(ram, 'ramType');
    messages.push({ level: ok ? 'ok' : 'error', text: ok ? `Mémoire ${str(ram, 'ramType')} supportée par la carte mère` : `Mémoire incompatible : ${str(ram, 'ramType')} sur une carte ${str(mb, 'ramType')}` });
  }
  if (mb && pcCase) {
    const ok = formats(pcCase).includes(str(mb, 'formFactor'));
    messages.push({ level: ok ? 'ok' : 'error', text: ok ? `La carte mère ${str(mb, 'formFactor')} entre dans le boîtier` : `Le boîtier n'accepte pas le format ${str(mb, 'formFactor')}` });
  }
  if (gpu && pcCase) {
    const ok = num(gpu, 'length') <= num(pcCase, 'maxGpu');
    messages.push({ level: ok ? 'ok' : 'error', text: ok ? `Carte graphique de ${num(gpu, 'length')} mm : elle passe (max. ${num(pcCase, 'maxGpu')} mm)` : `Carte graphique trop longue : ${num(gpu, 'length')} mm pour ${num(pcCase, 'maxGpu')} mm max.` });
  }

  const power = estimatePower(build);
  const recommended = recommendedWattage(build);
  if (psu && (cpu || gpu)) {
    const w = num(psu, 'wattage');
    if (w < power) messages.push({ level: 'error', text: `Alimentation insuffisante : ${w} W pour ${power} W estimés` });
    else if (w < recommended) messages.push({ level: 'warn', text: `Marge faible : ${w} W, ${recommended} W recommandés` });
    else messages.push({ level: 'ok', text: `Alimentation ${w} W : marge confortable (${power} W estimés)` });
  }

  const missing = SLOTS.filter((s) => !build[s.key]).map((s) => s.label);
  const total = Object.values(build).reduce((sum, p) => sum + (p?.price ?? 0), 0);

  return {
    messages,
    power,
    recommended,
    total,
    complete: missing.length === 0,
    compatible: !messages.some((m) => m.level === 'error'),
    missing,
  };
}
