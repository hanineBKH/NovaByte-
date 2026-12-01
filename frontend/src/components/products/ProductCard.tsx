import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { CATEGORY_LABELS } from '../../types';
import { useCart } from '../../context/CartContext';
import { chips } from '../../lib/specs';
import { formatPrice } from '../../lib/format';
import ProductArt from '../ui/ProductArt';
import { Stars, StockBadge } from '../ui/Misc';
import WishlistButton from './WishlistButton';

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [busy, setBusy] = useState(false);
  const soldOut = product.stock <= 0;

  const add = async () => {
    setBusy(true);
    await addItem(product._id, product.name);
    setBusy(false);
  };

  return (
    <article className="card product-card">
      <Link to={`/produit/${product.slug}`} className="product-art" aria-label={`Voir ${product.name}`}>
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <ProductArt category={product.category} accent={product.accent} variant={String(product.specs.type ?? '')} label={product.name} />}
        <span className="pad pad-tl" />
        <span className="pad pad-tr" />
        <span className="pad pad-bl" />
        <span className="pad pad-br" />
        <span className="product-cat">{CATEGORY_LABELS[product.category]}</span>
      </Link>
      <WishlistButton productId={product._id} name={product.name} className="on-card" />

      <div className="product-body">
        <div className="product-brand">{product.brand}</div>
        <h3 className="product-name">
          <Link to={`/produit/${product.slug}`}>{product.name}</Link>
        </h3>
        <ul className="chips" aria-label="Caractéristiques principales">
          {chips(product).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="product-meta">
          <Stars rating={product.rating} reviews={product.reviews} />
          <StockBadge stock={product.stock} />
        </div>
        <div className="product-foot">
          <span className="price">{formatPrice(product.price)}</span>
          <button className="btn btn-primary btn-sm" onClick={add} disabled={soldOut || busy} aria-label={`Ajouter ${product.name} au panier`}>
            <ShoppingBag size={16} />
            {soldOut ? 'Indisponible' : busy ? 'Ajout…' : 'Ajouter'}
          </button>
        </div>
      </div>
    </article>
  );
}
