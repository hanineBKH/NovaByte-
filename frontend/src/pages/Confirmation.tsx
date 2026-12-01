import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CircleAlert, RefreshCw } from 'lucide-react';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../lib/api';
import { formatPrice, shortId } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { ErrorState, Spinner } from '../components/ui/Misc';

const MAX_POLLS = 15;

export default function Confirmation() {
  const { orderId = '' } = useParams();
  const [params] = useSearchParams();
  const redirectStatus = params.get('redirect_status'); // renseigné par Stripe : succeeded | processing | failed
  const { resetCart } = useCart();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [polling, setPolling] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const cleared = useRef(false);

  // Le paiement est confirmé par le WEBHOOK Stripe, pas par le navigateur : on interroge donc l'API jusqu'au passage en "paid".
  useEffect(() => {
    let timer: number;
    let tries = 0;
    let cancelled = false;
    setPolling(true);

    const tick = async () => {
      try {
        const o = await orderService.get(orderId);
        if (cancelled) return;
        setOrder(o);
        if (o.status === 'pending' && ++tries < MAX_POLLS) timer = window.setTimeout(tick, 2000);
        else setPolling(false);
      } catch (e) {
        if (cancelled) return;
        setError(getErrorMessage(e));
        setPolling(false);
      }
    };
    tick();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [orderId, attempt]);

  const paid = order && ['paid', 'shipped', 'delivered'].includes(order.status);
  useEffect(() => {
    if (paid && !cleared.current) {
      cleared.current = true;
      resetCart();
    }
  }, [paid, resetCart]);

  if (error) {
    return (
      <div className="container page">
        <ErrorState message={error} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container page center-block">
        <Spinner />
        <p className="muted">Vérification de votre paiement…</p>
      </div>
    );
  }

  if (order.status === 'failed' || redirectStatus === 'failed') {
    return (
      <div className="container page confirm">
        <div className="confirm-icon confirm-fail">
          <CircleAlert size={44} />
        </div>
        <h1>Le paiement n'a pas abouti</h1>
        <p className="lead muted">Aucun montant n'a été débité. Votre panier est conservé : vous pouvez réessayer avec une autre carte.</p>
        <Link to="/paiement" className="btn btn-primary btn-lg">
          Réessayer le paiement
        </Link>
      </div>
    );
  }

  if (!paid) {
    return (
      <div className="container page confirm">
        <Spinner />
        <h1>Paiement reçu, confirmation en cours</h1>
        <p className="lead muted">Stripe nous notifie votre paiement, cela prend généralement quelques secondes.</p>
        {!polling && (
          <button className="btn btn-ghost" onClick={() => setAttempt((a) => a + 1)}>
            <RefreshCw size={16} />
            Actualiser le statut
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="container page confirm">
      <div className="confirm-icon" aria-hidden>
        <svg viewBox="0 0 52 52" width="64" height="64">
          <circle cx="26" cy="26" r="24" className="check-ring" />
          <path d="M15 27l8 8 14-16" className="check-mark" />
        </svg>
      </div>
      <h1>Merci {order.customer.name.split(' ')[0]}, votre commande est confirmée</h1>
      <p className="lead muted">
        Commande n° <strong className="order-ref">{shortId(order._id)}</strong> · livraison à {order.customer.city}
      </p>

      <div className="card receipt">
        <ul>
          {order.items.map((i) => (
            <li key={i.product}>
              <span>
                {i.quantity} × {i.name}
              </span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="totals">
          {order.discount > 0 && (
            <div className="discount">
              <dt>Remise ({order.couponCode})</dt>
              <dd>−{formatPrice(order.discount)}</dd>
            </div>
          )}
          <div>
            <dt>Livraison</dt>
            <dd>{order.shipping === 0 ? 'Offerte' : formatPrice(order.shipping)}</dd>
          </div>
          <div className="grand">
            <dt>Total payé</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="hero-cta">
        <Link to="/catalogue" className="btn btn-primary">
          Continuer mes achats
        </Link>
        {user && (
          <Link to="/commandes" className="btn btn-ghost">
            Suivre mes commandes
          </Link>
        )}
      </div>
    </div>
  );
}
