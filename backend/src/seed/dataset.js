const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { computeTotals } = require('../utils/pricing');
const catalogue = require('./products');

// Générateur pseudo-aléatoire déterministe : on obtient toujours les mêmes données.
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rand = rng(2024);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const DAY = 24 * 3600 * 1000;

const ACCOUNTS = [
  { name: 'Administrateur NovaByte', email: 'admin@novabyte.fr', password: 'Admin123!', role: 'admin' },
  { name: 'Camille Durand', email: 'camille@example.com', password: 'Demo1234!', city: 'Lyon', address: '12 rue des Lilas', postalCode: '69003' },
  { name: 'Lucas Martin', email: 'lucas.martin@example.com', password: 'Demo1234!', city: 'Paris', address: '8 avenue Foch', postalCode: '75016' },
  { name: 'Inès Bernard', email: 'ines.bernard@example.com', password: 'Demo1234!', city: 'Toulouse', address: '27 allée Jean Jaurès', postalCode: '31000' },
  { name: 'Hugo Petit', email: 'hugo.petit@example.com', password: 'Demo1234!', city: 'Nantes', address: '3 rue Crébillon', postalCode: '44000' },
  { name: 'Sarah Lefèvre', email: 'sarah.lefevre@example.com', password: 'Demo1234!', city: 'Lille', address: '41 rue Nationale', postalCode: '59800' },
  { name: 'Mehdi Haddad', email: 'mehdi.haddad@example.com', password: 'Demo1234!', city: 'Marseille', address: '15 boulevard Longchamp', postalCode: '13001' },
];

const COUPONS = [
  { code: 'BIENVENUE10', description: '10 % de remise sur votre commande', type: 'percent', value: 10 },
  { code: 'RENTREE20', description: '20 % dès 300 € d\'achats', type: 'percent', value: 20, minSubtotal: 300 },
  { code: 'MOINS25', description: '25 € offerts dès 200 € d\'achats', type: 'fixed', value: 25, minSubtotal: 200 },
  { code: 'LIVRAISON', description: 'Frais de livraison offerts', type: 'shipping', value: 0 },
  { code: 'EXPIRE', description: 'Code périmé (pour tester l\'erreur)', type: 'percent', value: 15, expiresAt: new Date('2024-01-01') },
];

const REVIEWS = {
  5: [['Excellent', 'Exactement ce que j\'attendais : installation simple, performances au rendez-vous et livraison rapide.'], ['Je recommande', 'Très bon produit, il fait le travail sans aucun souci depuis plusieurs semaines. Rapport qualité-prix imbattable.'], ['Parfait', 'Monté dans ma configuration le jour même, tout fonctionne du premier coup. Très satisfait de mon achat.']],
  4: [['Très bien', 'Bon produit dans l\'ensemble, quelques détails perfectibles mais rien de gênant au quotidien.'], ['Solide', 'Fait très bien son travail. Je retire une étoile pour l\'emballage un peu juste à la livraison.'], ['Satisfait', 'Conforme à la description et performant. Un excellent choix pour le prix.']],
  3: [['Correct', 'Un produit correct sans plus : il remplit sa fonction mais je m\'attendais à un peu mieux.'], ['Moyen', 'Fonctionne bien mais un peu bruyant à pleine charge. À réserver à un usage occasionnel.']],
};

/** Construit tout le jeu de données en mémoire (sans base) : testable et déterministe. */
async function buildDataset() {
  const oid = () => new mongoose.Types.ObjectId();
  const products = catalogue.map((p) => ({ ...p, _id: oid() }));
  const users = await Promise.all(ACCOUNTS.map(async (a) => ({ ...a, _id: oid(), password: await bcrypt.hash(a.password, 10) })));
  const customers = users.filter((u) => u.role !== 'admin');

  // --- Avis : 2 à 5 par produit, puis recalcul de la note moyenne ---
  const reviews = [];
  for (const product of products) {
    const authors = [...customers].sort(() => rand() - 0.5).slice(0, 2 + Math.floor(rand() * 4));
    for (const user of authors) {
      const rating = rand() < 0.62 ? 5 : rand() < 0.8 ? 4 : 3;
      const [title, comment] = pick(REVIEWS[rating]);
      const [first, last] = user.name.split(' ');
      reviews.push({ product: product._id, user: user._id, authorName: `${first} ${last[0]}.`, rating, title, comment, verified: rand() < 0.7, createdAt: new Date(Date.now() - Math.floor(rand() * 60) * DAY) });
    }
    const mine = reviews.filter((r) => r.product === product._id);
    product.rating = Math.round((mine.reduce((sum, r) => sum + r.rating, 0) / mine.length) * 10) / 10;
    product.reviews = mine.length;
  }

  // --- Commandes : 45 commandes sur 30 jours, statut selon l'ancienneté ---
  const inStock = products.filter((p) => p.stock > 0);
  const orders = [];
  for (let i = 0; i < 45; i++) {
    const user = pick(customers);
    const age = Math.floor(rand() * 30);
    const lines = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => ({ product: pick(inStock), quantity: 1 + (rand() < 0.2 ? 1 : 0) }));
    const items = lines.map((l) => ({ product: l.product._id, name: l.product.name, price: l.product.price, quantity: l.quantity, category: l.product.category }));
    const coupon = rand() < 0.25 ? COUPONS[0] : null;
    const totals = computeTotals(items, coupon);
    const status = rand() < 0.04 ? 'failed' : rand() < 0.04 ? 'pending' : age > 12 ? 'delivered' : age > 4 ? 'shipped' : 'paid';
    const paid = ['paid', 'shipped', 'delivered'].includes(status);
    orders.push({
      user: user._id,
      customer: { name: user.name, email: user.email, address: user.address, city: user.city, postalCode: user.postalCode, country: 'FR' },
      items, ...totals, couponCode: coupon && paid ? coupon.code : '',
      currency: 'eur', status, paymentIntentId: `pi_demo_${i}`,
      paidAt: paid ? new Date(Date.now() - age * DAY) : undefined,
      createdAt: new Date(Date.now() - age * DAY - Math.floor(rand() * 8) * 3600 * 1000),
    });
  }

  // --- Favoris de démonstration pour Camille ---
  const wanted = ['amd-ryzen-7-7800x3d', 'nvidia-geforce-rtx-4070-super-12-go-asus-dual', 'lg-ultragear-27-qhd-240-hz-ips', 'sony-wh-1000xm5-reduction-de-bruit'];
  const camille = users.find((u) => u.email === 'camille@example.com');
  camille.wishlist = products.filter((p) => wanted.includes(p.slug)).map((p) => p._id);

  return { products, users, reviews, orders, coupons: COUPONS };
}

module.exports = { buildDataset, ACCOUNTS };
