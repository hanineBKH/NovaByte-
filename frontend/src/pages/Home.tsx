import { Link } from 'react-router-dom';
import { Cpu, CreditCard, RotateCcw, Truck } from 'lucide-react';
import { productService } from '../services/productService';
import { useAsync } from '../hooks/useAsync';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '../types';
import HeroCircuit from '../components/ui/HeroCircuit';
import ProductArt from '../components/ui/ProductArt';
import ProductCard from '../components/products/ProductCard';
import { ProductCardSkeleton, ErrorState } from '../components/ui/Misc';

const ACCENT: Record<Category, string> = {
  cpu: '#e8553d', motherboard: '#f0a35e', ram: '#facc15', gpu: '#76b900', storage: '#60a5fa',
  psu: '#a78bfa', case: '#d6b08a', laptop: '#38bdf8', monitor: '#f472b6', peripheral: '#94a3b8',
};

export default function Home() {
  const featured = useAsync(() => productService.list({ featured: true, limit: 4, sort: 'rating' }), []);
  const cats = useAsync(() => productService.categories(), []);
  const counts = Object.fromEntries((cats.data ?? []).map((c) => [c.category, c.count]));

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Composez la machine qui vous ressemble, pièce par pièce.</h1>
            <p className="lead">Processeurs, cartes graphiques, SSD, écrans : tout le matériel en stock, et un configurateur qui vérifie la compatibilité avant que vous payiez.</p>
            <div className="hero-cta">
              <Link to="/catalogue" className="btn btn-primary btn-lg">
                Voir le catalogue
              </Link>
              <Link to="/configurateur" className="btn btn-ghost btn-lg">
                Composer mon PC
              </Link>
            </div>
            <ul className="hero-facts">
              <li>Livraison offerte dès 150 €</li>
              <li>Paiement sécurisé Stripe</li>
              <li>Retours sous 30 jours</li>
            </ul>
          </div>
          <HeroCircuit />
        </div>
      </section>

      <section className="section container" aria-labelledby="rayons">
        <div className="section-head">
          <h2 id="rayons">Les rayons</h2>
          <Link to="/catalogue" className="text-link">
            Tout le catalogue
          </Link>
        </div>
        <div className="rayons">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/catalogue?category=${c}`} className="rayon">
              <ProductArt category={c} accent={ACCENT[c]} variant={c === 'peripheral' ? 'Souris' : undefined} />
              <span className="rayon-name">{CATEGORY_LABELS[c]}</span>
              <span className="muted small">{counts[c] ? `${counts[c]} produits` : '\u00a0'}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="selection">
        <div className="section-head">
          <h2 id="selection">Les mieux notés du moment</h2>
          <Link to="/catalogue?sort=rating" className="text-link">
            Voir tout
          </Link>
        </div>
        {featured.error ? (
          <ErrorState message={featured.error} onRetry={featured.reload} />
        ) : (
          <div className="grid">
            {featured.loading ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />) : featured.data?.items.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      <section className="section container">
        <div className="builder-band">
          <div>
            <h2>Un PC qui démarre du premier coup</h2>
            <p className="lead">Choisissez vos composants un à un : le configurateur grise ce qui ne va pas ensemble (socket, mémoire, format, longueur de carte) et calcule la puissance d'alimentation nécessaire.</p>
            <Link to="/configurateur" className="btn btn-primary btn-lg">
              <Cpu size={19} />
              Ouvrir le configurateur
            </Link>
          </div>
          <ul className="band-checks" aria-label="Vérifications automatiques">
            <li>Socket du processeur et de la carte mère</li>
            <li>Type de mémoire DDR4 ou DDR5</li>
            <li>Format de la carte mère dans le boîtier</li>
            <li>Longueur de la carte graphique</li>
            <li>Puissance de l'alimentation avec marge</li>
          </ul>
        </div>
      </section>

      <section className="section container services" aria-label="Nos engagements">
        <div>
          <Truck size={22} />
          <h3>Expédition en 24 h</h3>
          <p className="muted">Commande passée avant 15 h, expédiée le jour même.</p>
        </div>
        <div>
          <CreditCard size={22} />
          <h3>Paiement sécurisé</h3>
          <p className="muted">Traité par Stripe : nous ne voyons jamais votre carte.</p>
        </div>
        <div>
          <RotateCcw size={22} />
          <h3>30 jours pour changer d'avis</h3>
          <p className="muted">Retour simple si le produit ne vous convient pas.</p>
        </div>
      </section>
    </>
  );
}
