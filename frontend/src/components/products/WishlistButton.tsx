import { Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';

export default function WishlistButton({ productId, name, className = '' }: { productId: string; name: string; className?: string }) {
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const active = has(productId);

  const click = () => {
    // Invité : on l'envoie se connecter, puis on le ramène sur la page
    if (!user) return navigate('/connexion', { state: { from: pathname } });
    toggle(productId, name);
  };

  return (
    <button type="button" className={`wish-btn ${active ? 'active' : ''} ${className}`} onClick={click} aria-pressed={active} aria-label={active ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}>
      <Heart size={18} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
