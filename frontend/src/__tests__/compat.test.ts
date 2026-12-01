import { analyzeBuild, checkCandidate, estimatePower, recommendedWattage } from '../lib/compat';
import { makeProduct } from '../test/fixtures';

const cpuAM5 = makeProduct({ category: 'cpu', specs: { socket: 'AM5', tdp: 120 } });
const mbAM5 = makeProduct({ _id: 'm1', category: 'motherboard', specs: { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX' } });
const mbIntel = makeProduct({ _id: 'm2', category: 'motherboard', specs: { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'mATX' } });
const ramDDR4 = makeProduct({ _id: 'r1', category: 'ram', specs: { ramType: 'DDR4' } });
const gpuBig = makeProduct({ _id: 'g1', category: 'gpu', specs: { tdp: 320, length: 340 } });
const smallCase = makeProduct({ _id: 'c1', category: 'case', specs: { formFactors: ['mATX', 'ITX'], maxGpu: 270 } });

describe('compatibilité du configurateur', () => {
  test('refuse une carte mère dont le socket ne correspond pas au processeur', () => {
    const v = checkCandidate({ cpu: cpuAM5 }, mbIntel, 'motherboard');
    expect(v.ok).toBe(false);
    expect(v.reason).toMatch(/LGA1700/);
  });

  test('accepte une carte mère au même socket', () => {
    expect(checkCandidate({ cpu: cpuAM5 }, mbAM5, 'motherboard').ok).toBe(true);
  });

  test('refuse une mémoire DDR4 sur une carte DDR5', () => {
    expect(checkCandidate({ motherboard: mbAM5 }, ramDDR4, 'ram').ok).toBe(false);
  });

  test('refuse une carte graphique trop longue pour le boîtier', () => {
    const v = checkCandidate({ case: smallCase }, gpuBig, 'gpu');
    expect(v.ok).toBe(false);
    expect(v.reason).toMatch(/340 mm/);
  });

  test('refuse un boîtier qui n\'accepte pas le format ATX', () => {
    expect(checkCandidate({ motherboard: mbAM5 }, smallCase, 'case').ok).toBe(false);
  });
});

describe('puissance', () => {
  test('estime CPU + GPU + 100 W et recommande 30 % de marge', () => {
    const build = { cpu: cpuAM5, gpu: gpuBig };
    expect(estimatePower(build)).toBe(540);
    expect(recommendedWattage(build)).toBe(750); // 540 × 1,3 = 702 -> 750
  });

  test('signale une alimentation insuffisante', () => {
    const psu = makeProduct({ category: 'psu', specs: { wattage: 450 } });
    const a = analyzeBuild({ cpu: cpuAM5, gpu: gpuBig, psu });
    expect(a.compatible).toBe(false);
    expect(a.messages.some((m) => /insuffisante/.test(m.text))).toBe(true);
  });

  test('liste les pièces manquantes et additionne le prix', () => {
    const a = analyzeBuild({ cpu: cpuAM5, motherboard: mbAM5 });
    expect(a.complete).toBe(false);
    expect(a.missing).toContain('Boîtier');
    expect(a.total).toBe(798);
  });
});
