const { computeTotals, toCents, round2 } = require('../src/utils/pricing');

describe('pricing', () => {
  test('ajoute les frais de port sous le seuil de gratuité', () => {
    expect(computeTotals([{ price: 49, quantity: 2 }])).toEqual({ subtotal: 98, discount: 0, shipping: 6.9, total: 104.9 });
  });

  test('livraison offerte à partir de 150 €', () => {
    expect(computeTotals([{ price: 150, quantity: 1 }])).toEqual({ subtotal: 150, discount: 0, shipping: 0, total: 150 });
  });

  test('panier vide : tout à zéro', () => {
    expect(computeTotals([])).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 });
  });

  test('applique un code promo en pourcentage', () => {
    expect(computeTotals([{ price: 100, quantity: 1 }], { type: 'percent', value: 10 })).toEqual({ subtotal: 100, discount: 10, shipping: 6.9, total: 96.9 });
  });

  test('un montant fixe ne peut pas dépasser le sous-total', () => {
    expect(computeTotals([{ price: 20, quantity: 1 }], { type: 'fixed', value: 50 }).discount).toBe(20);
  });

  test('le code livraison offre les frais de port', () => {
    expect(computeTotals([{ price: 40, quantity: 1 }], { type: 'shipping', value: 0 })).toEqual({ subtotal: 40, discount: 0, shipping: 0, total: 40 });
  });

  test('la livraison offerte se juge après la remise', () => {
    // 160 € - 10 % = 144 € : sous le seuil de 150 €, les frais de port s'appliquent
    expect(computeTotals([{ price: 160, quantity: 1 }], { type: 'percent', value: 10 }).shipping).toBe(6.9);
  });

  test('évite les erreurs de flottants et convertit en centimes', () => {
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(toCents(104.9)).toBe(10490);
  });
});
