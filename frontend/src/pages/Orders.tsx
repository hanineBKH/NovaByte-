import { Link, Navigate, useLocation } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';
import { orderService } from '../services/orderService';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatPrice, shortId } from '../lib/format';
import type { OrderStatus } from '../types';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Misc';

const TIMELINE: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Reçue' },
  { status: 'paid', label: 'Payée' },
  { status: 'shipped', label: 'Expédiée' },
  { status: 'delivered', label: 'Livrée' },
];

export default function Orders() {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const { data, loading, error, reload } = useAsync(() => (user ? orderService.mine() : Promise.resolve([])), [user?._id]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Mes commandes</h1>
        <p className="muted">Bonjour {user.name.split(' ')[0]}, retrouvez ici l'état de vos achats.</p>
      </header>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <Skeleton className="sk-block" />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<PackageOpen size={34} />}
          title="Aucune commande pour l'instant"
          action={
            <Link to="/catalogue" className="btn btn-primary">
              Découvrir le catalogue
            </Link>
          }
        >
          Vos prochains achats apparaîtront ici avec leur suivi.
        </EmptyState>
      ) : (
        <ul className="orders">
          {data.map((o) => {
            const reached = TIMELINE.findIndex((t) => t.status === o.status);
            return (
              <li key={o._id} className="card order-card">
                <div className="order-head">
                  <div>
                    <strong>Commande {shortId(o._id)}</strong>
                    <span className="muted small"> · passée le {formatDate(o.createdAt)}</span>
                  </div>
                  <strong>{formatPrice(o.total)}</strong>
                </div>
                <p className="muted order-items">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
                {o.status === 'failed' ? (
                  <p className="form-error">Le paiement de cette commande a échoué.</p>
                ) : (
                  <ol className="timeline" aria-label="Suivi de la commande">
                    {TIMELINE.map((t, i) => (
                      <li key={t.status} className={i < reached ? 'done' : i === reached ? 'current' : ''}>
                        {t.label}
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
