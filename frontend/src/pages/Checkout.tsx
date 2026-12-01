import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { ShoppingBag } from 'lucide-react';
import { STRIPE_PUBLISHABLE_KEY } from '../lib/env';
import { getErrorMessage } from '../lib/api';
import { formatPrice } from '../lib/format';
import { orderService, type CheckoutResult } from '../services/orderService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { Customer } from '../types';
import CheckoutForm from '../components/checkout/CheckoutForm';
import ProductArt from '../components/ui/ProductArt';
import { EmptyState, Skeleton } from '../components/ui/Misc';

// Stripe.js n'est chargé qu'à l'arrivée sur la page de paiement, puis réutilisé (une seule instance, comme recommandé par Stripe)
let stripeInstance: ReturnType<typeof loadStripe> | null = null;
const getStripe = () => {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  stripeInstance ??= loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripeInstance;
};

export default function Checkout() {
  const { cart, loading } = useCart();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping');
  const [intent, setIntent] = useState<CheckoutResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Customer>({ name: user?.name ?? '', email: user?.email ?? '', phone: '', address: '', city: '', postalCode: '', country: 'FR' });

  const set = (key: keyof Customer) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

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
          title="Rien à payer pour le moment"
          action={
            <Link to="/catalogue" className="btn btn-primary">
              Parcourir le catalogue
            </Link>
          }
        >
          Votre panier est vide.
        </EmptyState>
      </div>
    );
  }

  const submitShipping = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      setIntent(await orderService.checkout(cart.cartId, form));
      setStep('payment');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Paiement</h1>
        <ol className="steps" aria-label="Étapes">
          <li className={step === 'shipping' ? 'current' : 'done'}>Livraison</li>
          <li className={step === 'payment' ? 'current' : ''}>Paiement</li>
          <li>Confirmation</li>
        </ol>
      </header>

      <div className="checkout-layout">
        <div className="card checkout-main">
          {step === 'shipping' ? (
            <form onSubmit={submitShipping} className="form-grid" noValidate={false}>
              <h2 className="full">Où livrer votre commande ?</h2>
              <label>
                Nom complet
                <input required minLength={2} autoComplete="name" value={form.name} onChange={set('name')} />
              </label>
              <label>
                Adresse e-mail
                <input required type="email" autoComplete="email" value={form.email} onChange={set('email')} />
              </label>
              <label className="full">
                Adresse
                <input required minLength={5} autoComplete="street-address" value={form.address} onChange={set('address')} placeholder="Numéro et nom de rue" />
              </label>
              <label>
                Code postal
                <input required minLength={4} autoComplete="postal-code" value={form.postalCode} onChange={set('postalCode')} />
              </label>
              <label>
                Ville
                <input required minLength={2} autoComplete="address-level2" value={form.city} onChange={set('city')} />
              </label>
              <label>
                Téléphone <span className="muted">(facultatif)</span>
                <input type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />
              </label>
              <label>
                Pays
                <select value={form.country} onChange={set('country')}>
                  <option value="FR">France</option>
                  <option value="BE">Belgique</option>
                  <option value="CH">Suisse</option>
                  <option value="ES">Espagne</option>
                  <option value="DE">Allemagne</option>
                </select>
              </label>
              {error && (
                <p className="form-error full" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-primary btn-lg full" disabled={submitting}>
                {submitting ? 'Préparation du paiement…' : 'Continuer vers le paiement'}
              </button>
            </form>
          ) : intent && getStripe() ? (
            <>
              <h2>Paiement par carte</h2>
              <Elements
                stripe={getStripe()}
                options={{
                  clientSecret: intent.clientSecret,
                  appearance: { theme: theme === 'dark' ? 'night' : 'stripe', variables: { colorPrimary: '#f0a35e', borderRadius: '10px', fontFamily: 'Instrument Sans Variable, system-ui, sans-serif' } },
                }}
              >
                <CheckoutForm orderId={intent.orderId} amount={intent.amount} onBack={() => setStep('shipping')} />
              </Elements>
            </>
          ) : (
            <p className="form-error" role="alert">
              La clé publiable Stripe est absente. Ajoutez VITE_STRIPE_PUBLISHABLE_KEY dans frontend/.env puis relancez le serveur.
            </p>
          )}
        </div>

        <aside className="card order-summary" aria-label="Récapitulatif">
          <h2>Votre commande</h2>
          <ul>
            {cart.items.map((l) => (
              <li key={l.product._id}>
                <div className="mini-art">
                  <ProductArt category={l.product.category} accent={l.product.accent} />
                  <span className="qty">{l.quantity}</span>
                </div>
                <span className="mini-name">{l.product.name}</span>
                <span>{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div>
              <dt>Sous-total</dt>
              <dd>{formatPrice(cart.subtotal)}</dd>
            </div>
            {cart.discount > 0 && (
              <div className="discount">
                <dt>Remise{cart.coupon ? ` (${cart.coupon.code})` : ''}</dt>
                <dd>−{formatPrice(cart.discount)}</dd>
              </div>
            )}
            <div>
              <dt>Livraison</dt>
              <dd>{cart.shipping === 0 ? 'Offerte' : formatPrice(cart.shipping)}</dd>
            </div>
            <div className="grand">
              <dt>Total TTC</dt>
              <dd>{formatPrice(cart.total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
