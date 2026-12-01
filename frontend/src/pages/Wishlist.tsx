import { Link, Navigate, useLocation } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { wishlistService } from '../services/wishlistService';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/products/ProductCard';
import { EmptyState, ErrorState, ProductCardSkeleton } from '../components/ui/Misc';

export default function Wishlist() {
  const { user, loading: authLoading } = useAuth();
  const { count } = useWishlist(); // se met à jour quand on retire un favori
  const location = useLocation();
  const { data, loading, error, reload } = useAsync(() => (user ? wishlistService.list() : Promise.resolve(null)), [user?._id, count]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Mes favoris</h1>
        <p className="muted">{data ? `${data.items.length} produit${data.items.length > 1 ? 's' : ''}` : '\u00a0'}</p>
      </header>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid">{[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}</div>
      ) : data && data.items.length > 0 ? (
        <div className="grid">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      ) : (
        <EmptyState
          icon={<Heart size={34} />}
          title="Aucun favori pour l'instant"
          action={<Link to="/catalogue" className="btn btn-primary">Parcourir le catalogue</Link>}
        >
          Cliquez sur le cœur d'un produit pour le retrouver ici.
        </EmptyState>
      )}
    </div>
  );
}
