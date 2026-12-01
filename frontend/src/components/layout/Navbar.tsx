import { FormEvent, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Heart, LogOut, Menu, Moon, Search, ShoppingBag, Sun, User as UserIcon, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';
import Logo from './Logo';

export default function Navbar() {
  const { count, openDrawer } = useCart();
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/catalogue?q=${encodeURIComponent(q.trim())}` : '/catalogue');
    setQ('');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="NovaByte, retour à l'accueil">
          <Logo />
          <span>NovaByte</span>
        </Link>

        <nav className={`nav-links ${menu ? 'open' : ''}`} aria-label="Navigation principale">
          <NavLink to="/catalogue">Catalogue</NavLink>
          <NavLink to="/configurateur">Configurateur PC</NavLink>
          {user && <NavLink to="/commandes">Mes commandes</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Administration</NavLink>}
        </nav>

        <form className="nav-search" onSubmit={submit} role="search">
          <Search size={16} aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un composant" aria-label="Rechercher un produit" />
        </form>

        <div className="nav-actions">
          <button className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          {user && (
            <Link to="/favoris" className="icon-btn" aria-label={`Mes favoris, ${wishCount} produit${wishCount > 1 ? 's' : ''}`}>
              <Heart size={19} />
              {wishCount > 0 && <span className="badge">{wishCount}</span>}
            </Link>
          )}
          {user ? (
            <button className="icon-btn" onClick={logout} aria-label={`Se déconnecter (${user.name})`} title={`${user.name} — se déconnecter`}>
              <LogOut size={19} />
            </button>
          ) : (
            <Link to="/connexion" className="icon-btn" aria-label="Se connecter">
              <UserIcon size={19} />
            </Link>
          )}
          <button className="icon-btn cart-btn" onClick={openDrawer} aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}>
            <ShoppingBag size={19} />
            {count > 0 && <span className="badge">{count}</span>}
          </button>
          <button className="icon-btn menu-btn" onClick={() => setMenu((m) => !m)} aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menu}>
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
