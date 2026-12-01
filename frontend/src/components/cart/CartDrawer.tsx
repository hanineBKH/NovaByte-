import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import CartLineRow from './CartLineRow';
import CartSummary from './CartSummary';

export default function CartDrawer() {
  const { cart, count, drawerOpen, closeDrawer } = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    closeDrawer();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  return (
    <>
      <div className={`overlay ${drawerOpen ? 'show' : ''}`} onClick={closeDrawer} aria-hidden />
      <aside className={`drawer ${drawerOpen ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Panier" aria-hidden={!drawerOpen}>
        <header className="drawer-head">
          <h2>Votre panier {count > 0 && <span className="muted">({count})</span>}</h2>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Fermer le panier">
            <X size={20} />
          </button>
        </header>

        {cart && cart.items.length > 0 ? (
          <>
            <ul className="drawer-lines">
              {cart.items.map((l) => (
                <CartLineRow key={l.product._id} line={l} compact />
              ))}
            </ul>
            <footer className="drawer-foot">
              <CartSummary cart={cart}>
                <div className="stack">
                  <Link to="/paiement" className="btn btn-primary btn-block">
                    Passer au paiement
                  </Link>
                  <Link to="/panier" className="btn btn-ghost btn-block">
                    Voir le panier
                  </Link>
                </div>
              </CartSummary>
            </footer>
          </>
        ) : (
          <div className="drawer-empty">
            <ShoppingBag size={36} aria-hidden />
            <p>Votre panier est vide.</p>
            <Link to="/catalogue" className="btn btn-primary" onClick={closeDrawer}>
              Parcourir le catalogue
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
