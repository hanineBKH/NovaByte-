import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartLineRow from '../components/cart/CartLineRow';
import CartSummary from '../components/cart/CartSummary';
import { EmptyState, Skeleton } from '../components/ui/Misc';

export default function CartPage() {
  const { cart, loading } = useCart();

  if (loading) {
    return (
      <div className="container page">
        <Skeleton className="sk-block" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container page">
        <EmptyState
          icon={<ShoppingBag size={34} />}
          title="Votre panier est vide"
          action={
            <Link to="/catalogue" className="btn btn-primary">
              Parcourir le catalogue
            </Link>
          }
        >
          Ajoutez des composants depuis le catalogue ou composez une configuration complète.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Votre panier</h1>
        <p className="muted">{cart.count} article{cart.count > 1 ? 's' : ''}</p>
      </header>
      <div className="cart-layout">
        <ul className="cart-lines card">{cart.items.map((l) => <CartLineRow key={l.product._id} line={l} />)}</ul>
        <CartSummary cart={cart} couponEditable>
          <div className="stack">
            <Link to="/paiement" className="btn btn-primary btn-lg btn-block">
              Passer au paiement
            </Link>
            <Link to="/catalogue" className="btn btn-ghost btn-block">
              Continuer mes achats
            </Link>
          </div>
        </CartSummary>
      </div>
    </div>
  );
}
