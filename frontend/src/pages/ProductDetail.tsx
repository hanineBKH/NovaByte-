import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { productService } from '../services/productService';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { CATEGORY_LABELS } from '../types';
import { specLines } from '../lib/specs';
import { formatPrice } from '../lib/format';
import ProductArt from '../components/ui/ProductArt';
import ProductCard from '../components/products/ProductCard';
import { ErrorState, QuantityStepper, Skeleton, Stars, StockBadge } from '../components/ui/Misc';
import WishlistButton from '../components/products/WishlistButton';
import ReviewSection from '../components/products/ReviewSection';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  const { data: product, loading, error, reload } = useAsync(() => productService.get(slug), [slug]);
  const related = useAsync(
    () => (product ? productService.list({ category: product.category, limit: 5, sort: 'rating' }) : Promise.resolve(null)),
    [product?._id]
  );

  if (loading) {
    return (
      <div className="container page detail">
        <Skeleton className="sk-detail-art" />
        <div>
          <Skeleton className="sk-line" />
          <Skeleton className="sk-line short" />
          <Skeleton className="sk-block" />
        </div>
      </div>
    );
  }
  if (error || !product) {
    return (
      <div className="container page">
        <ErrorState message={error ?? 'Produit introuvable.'} onRetry={reload} />
      </div>
    );
  }

  const soldOut = product.stock <= 0;
  const maxQty = Math.min(product.stock, 10);
  const add = async () => {
    setBusy(true);
    await addItem(product._id, product.name, qty);
    setBusy(false);
  };
  const others = related.data?.items.filter((p) => p._id !== product._id).slice(0, 4) ?? [];

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link to="/catalogue">Catalogue</Link>
        <span aria-hidden>/</span>
        <Link to={`/catalogue?category=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link>
      </nav>

      <div className="detail">
        <div className="detail-art">
          {product.image ? <img src={product.image} alt={product.name} /> : <ProductArt category={product.category} accent={product.accent} variant={String(product.specs.type ?? '')} label={product.name} />}
          <span className="pad pad-tl" />
          <span className="pad pad-tr" />
          <span className="pad pad-bl" />
          <span className="pad pad-br" />
        </div>

        <div className="detail-info">
          <div className="product-brand">{product.brand}</div>
          <h1>{product.name}</h1>
          <div className="product-meta">
            <Stars rating={product.rating} reviews={product.reviews} />
            <StockBadge stock={product.stock} />
          </div>
          <p className="lead">{product.description}</p>

          <div className="buy-box">
            <div className="price price-lg">{formatPrice(product.price)}</div>
            <div className="buy-row">
              <QuantityStepper value={qty} max={Math.max(1, maxQty)} onChange={setQty} disabled={soldOut} />
              <WishlistButton productId={product._id} name={product.name} className="inline" />
              <button className="btn btn-primary btn-lg" onClick={add} disabled={soldOut || busy}>
                <ShoppingBag size={18} />
                {soldOut ? 'Indisponible' : busy ? 'Ajout…' : 'Ajouter au panier'}
              </button>
            </div>
            <ul className="assurances">
              <li>
                <Truck size={16} /> Livraison offerte dès 150 €
              </li>
              <li>
                <ShieldCheck size={16} /> Garantie constructeur 2 ans
              </li>
            </ul>
          </div>
        </div>
      </div>

      <section className="specs" aria-labelledby="specs-title">
        <h2 id="specs-title">Caractéristiques</h2>
        <dl>
          {specLines(product).map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ReviewSection slug={product.slug} onChange={reload} />

      {others.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Dans le même rayon</h2>
          </div>
          <div className="grid">{others.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
