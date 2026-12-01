import { Link } from 'react-router-dom';
import { CATEGORIES, CATEGORY_LABELS } from '../../types';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            <Logo size={28} />
            <span>NovaByte</span>
          </div>
          <p className="muted footer-blurb">Composants, portables, écrans et périphériques. Composez votre PC avec vérification de compatibilité intégrée.</p>
        </div>
        <div>
          <h4>Rayons</h4>
          <ul>
            {CATEGORIES.slice(0, 5).map((c) => (
              <li key={c}>
                <Link to={`/catalogue?category=${c}`}>{CATEGORY_LABELS[c]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Plus de rayons</h4>
          <ul>
            {CATEGORIES.slice(5).map((c) => (
              <li key={c}>
                <Link to={`/catalogue?category=${c}`}>{CATEGORY_LABELS[c]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Service</h4>
          <ul className="muted">
            <li>Livraison offerte dès 150 €</li>
            <li>Paiement sécurisé par Stripe</li>
            <li>Retours sous 30 jours</li>
          </ul>
        </div>
      </div>
      <div className="container footer-note muted small">Site de démonstration réalisé dans le cadre d'un workshop : les paiements fonctionnent en mode test uniquement (carte 4242 4242 4242 4242).</div>
    </footer>
  );
}
