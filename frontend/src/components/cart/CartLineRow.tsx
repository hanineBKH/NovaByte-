import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import type { CartLine } from '../../types';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/format';
import ProductArt from '../ui/ProductArt';
import { QuantityStepper } from '../ui/Misc';

export default function CartLineRow({ line, compact = false }: { line: CartLine; compact?: boolean }) {
  const { updateQuantity, removeItem, closeDrawer } = useCart();
  const { product, quantity } = line;

  return (
    <li className={`cart-line ${compact ? 'compact' : ''}`}>
      <Link to={`/produit/${product.slug}`} className="cart-thumb" onClick={closeDrawer} aria-label={product.name}>
        <ProductArt category={product.category} accent={product.accent} label={product.name} />
      </Link>
      <div className="cart-info">
        <Link to={`/produit/${product.slug}`} className="cart-name" onClick={closeDrawer}>
          {product.name}
        </Link>
        <span className="muted small">{formatPrice(product.price)} l'unité</span>
        <div className="cart-controls">
          <QuantityStepper value={quantity} max={Math.min(product.stock, 10)} onChange={(n) => updateQuantity(product._id, n)} label={`Quantité de ${product.name}`} />
          <button className="link-btn" onClick={() => removeItem(product._id)} aria-label={`Retirer ${product.name} du panier`}>
            <Trash2 size={15} />
            Retirer
          </button>
        </div>
      </div>
      <strong className="cart-total">{formatPrice(line.lineTotal)}</strong>
    </li>
  );
}
