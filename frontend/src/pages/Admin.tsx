import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { adminService } from '../services/adminService';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { formatDate, formatPrice, shortId } from '../lib/format';
import { CATEGORIES, CATEGORY_LABELS, STATUS_LABELS, type AdminStats, type Category, type OrderStatus, type Product } from '../types';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Misc';

type Tab = 'dashboard' | 'orders' | 'products';

export default function Admin() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [tab, setTab] = useState<Tab>('dashboard');

  if (loading) return null;
  if (!user) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  if (user.role !== 'admin') {
    return (
      <div className="container page">
        <EmptyState icon={<ShieldAlert size={34} />} title="Accès réservé" action={<Link to="/" className="btn btn-primary">Retour à l'accueil</Link>}>
          Cette section est réservée aux administrateurs de la boutique.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Administration</h1>
        <div className="tabs admin-tabs" role="tablist">
          {(['dashboard', 'orders', 'products'] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
              {t === 'dashboard' ? 'Tableau de bord' : t === 'orders' ? 'Commandes' : 'Produits'}
            </button>
          ))}
        </div>
      </header>
      {tab === 'dashboard' && <Dashboard />}
      {tab === 'orders' && <OrdersTab />}
      {tab === 'products' && <ProductsTab />}
    </div>
  );
}

/* ------------------------------ Tableau de bord ------------------------------ */

function RevenueChart({ days }: { days: AdminStats['days'] }) {
  const max = Math.max(...days.map((d) => d.revenue), 1);
  const W = 640, H = 200, pad = 28, bw = (W - pad * 2) / days.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} className="chart" role="img" aria-label="Chiffre d'affaires par jour sur 14 jours">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad} x2={W - pad} y1={H - f * (H - 20)} y2={H - f * (H - 20)} className="grid-line" />
      ))}
      {days.map((d, i) => {
        const h = (d.revenue / max) * (H - 20);
        return (
          <g key={d.date}>
            <rect x={pad + i * bw + 4} y={H - h} width={bw - 8} height={Math.max(h, 2)} rx="4" className={d.revenue ? 'bar-on' : 'bar-off'}>
              <title>{`${formatDate(d.date)} : ${formatPrice(d.revenue)} (${d.orders} commande${d.orders > 1 ? 's' : ''})`}</title>
            </rect>
            {(i === 0 || i === days.length - 1 || i % 4 === 0) && (
              <text x={pad + i * bw + bw / 2} y={H + 18} textAnchor="middle" className="axis">{d.date.slice(8)}/{d.date.slice(5, 7)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Dashboard() {
  const { data, loading, error, reload } = useAsync(() => adminService.stats(), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !data) return <Skeleton className="sk-block" />;

  const cards = [
    { label: "Chiffre d'affaires", value: formatPrice(data.revenue) },
    { label: 'Commandes payées', value: String(data.orders) },
    { label: 'Panier moyen', value: formatPrice(data.averageBasket) },
    { label: 'Clients', value: String(data.customers) },
  ];

  return (
    <div className="dash">
      <div className="stat-cards">
        {cards.map((c) => (
          <div key={c.label} className="card stat">
            <span className="muted small">{c.label}</span>
            <strong>{c.value}</strong>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <section className="card panel">
          <h2>Ventes des 14 derniers jours</h2>
          <RevenueChart days={data.days} />
        </section>

        <section className="card panel">
          <h2>Statut des commandes</h2>
          <ul className="status-list">
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => (
              <li key={s}>
                <span className={`dot dot-${s}`} />
                {STATUS_LABELS[s]}
                <strong>{data.statuses[s] ?? 0}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="card panel">
          <h2>Produits les plus vendus</h2>
          <ol className="rank">
            {data.topProducts.map((p) => (
              <li key={p.productId}>
                <span>{p.name}</span>
                <span className="muted small">{p.quantity} vendus · {formatPrice(p.revenue)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card panel">
          <h2>Stock faible</h2>
          {data.lowStock.length === 0 ? (
            <p className="muted">Tout est bien approvisionné.</p>
          ) : (
            <ul className="rank">
              {data.lowStock.map((p) => (
                <li key={p._id}>
                  <Link to={`/produit/${p.slug}`}>{p.name}</Link>
                  <span className={`stock ${p.stock === 0 ? 'stock-out' : 'stock-low'}`}>{p.stock === 0 ? 'Rupture' : `${p.stock} en stock`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------------------------------- Commandes ---------------------------------- */

function OrdersTab() {
  const { notify } = useToast();
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useAsync(() => adminService.orders({ status: status || undefined, page }), [status, page]);

  const advance = async (id: string, next: 'shipped' | 'delivered') => {
    try {
      await adminService.setOrderStatus(id, next);
      notify(`Commande ${shortId(id)} : ${STATUS_LABELS[next].toLowerCase()}`);
      reload();
    } catch (e) {
      notify(getErrorMessage(e), 'error');
    }
  };

  return (
    <section>
      <div className="toolbar">
        <label className="sort">
          <span className="sr-only">Filtrer par statut</span>
          <select value={status} onChange={(e) => { setStatus(e.target.value as OrderStatus | ''); setPage(1); }}>
            <option value="">Tous les statuts</option>
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </label>
        <span className="muted toolbar-count">{data ? `${data.total} commande${data.total > 1 ? 's' : ''}` : ''}</span>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Skeleton className="sk-block" /> : (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Commande</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th><th /></tr></thead>
            <tbody>
              {data?.items.map((o) => (
                <tr key={o._id}>
                  <td><strong>{shortId(o._id)}</strong><div className="muted small">{formatDate(o.createdAt)}</div></td>
                  <td>{o.customer.name}<div className="muted small">{o.customer.city}</div></td>
                  <td>{o.itemCount}</td>
                  <td>{formatPrice(o.total)}{o.couponCode && <div className="muted small">{o.couponCode}</div>}</td>
                  <td><span className={`pill pill-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                  <td className="right">
                    {o.status === 'paid' && <button className="btn btn-ghost btn-sm" onClick={() => advance(o._id, 'shipped')}>Marquer expédiée</button>}
                    {o.status === 'shipped' && <button className="btn btn-ghost btn-sm" onClick={() => advance(o._id, 'delivered')}>Marquer livrée</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.pages > 1 && <Pager page={page} pages={data.pages} onPage={setPage} />}
    </section>
  );
}

function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Précédent</button>
      <span>Page {page} sur {pages}</span>
      <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Suivant</button>
    </nav>
  );
}

/* ----------------------------------- Produits ----------------------------------- */

function ProductRow({ product, onChanged }: { product: Product; onChanged: () => void }) {
  const { notify } = useToast();
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const dirty = Number(price) !== product.price || Number(stock) !== product.stock;

  const save = async () => {
    try {
      await adminService.updateProduct(product._id, { price: Number(price), stock: Number(stock) });
      notify(`${product.name} mis à jour`);
      onChanged();
    } catch (e) {
      notify(getErrorMessage(e), 'error');
    }
  };
  const remove = async () => {
    if (!window.confirm(`Supprimer « ${product.name} » ?`)) return;
    try {
      await adminService.deleteProduct(product._id);
      notify('Produit supprimé');
      onChanged();
    } catch (e) {
      notify(getErrorMessage(e), 'error');
    }
  };

  return (
    <tr>
      <td><Link to={`/produit/${product.slug}`}>{product.name}</Link><div className="muted small">{product.brand}</div></td>
      <td>{CATEGORY_LABELS[product.category]}</td>
      <td><input className="cell-input" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`Prix de ${product.name}`} /></td>
      <td><input className="cell-input" type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} aria-label={`Stock de ${product.name}`} /></td>
      <td className="right row-actions">
        <button className="btn btn-primary btn-sm" disabled={!dirty} onClick={save}>Enregistrer</button>
        <button className="icon-btn" onClick={remove} aria-label={`Supprimer ${product.name}`}><Trash2 size={17} /></button>
      </td>
    </tr>
  );
}

function ProductsTab() {
  const { notify } = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const { data, loading, error, reload } = useAsync(() => adminService.products({ q: q || undefined, page }), [q, page]);
  const [form, setForm] = useState({ name: '', brand: '', description: '', price: '', stock: '', category: 'cpu' as Category });

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createProduct({ ...form, price: Number(form.price), stock: Number(form.stock) });
      notify('Produit créé');
      setForm({ name: '', brand: '', description: '', price: '', stock: '', category: 'cpu' });
      setCreating(false);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <section>
      <div className="toolbar">
        <label className="search-field">
          <Search size={16} aria-hidden />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Rechercher un produit" aria-label="Rechercher un produit" />
        </label>
        <button className="btn btn-primary" onClick={() => setCreating((c) => !c)}><Plus size={17} />Nouveau produit</button>
      </div>

      {creating && (
        <form className="card form-grid new-product" onSubmit={create}>
          <label>Nom<input required minLength={3} value={form.name} onChange={set('name')} /></label>
          <label>Marque<input required value={form.brand} onChange={set('brand')} /></label>
          <label>Rayon
            <select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}</select>
          </label>
          <div className="two-cols">
            <label>Prix (€)<input required type="number" min={0} step="0.01" value={form.price} onChange={set('price')} /></label>
            <label>Stock<input required type="number" min={0} value={form.stock} onChange={set('stock')} /></label>
          </div>
          <label className="full">Description<textarea required minLength={10} rows={2} value={form.description} onChange={set('description')} /></label>
          <button className="btn btn-primary full">Créer le produit</button>
        </form>
      )}

      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Skeleton className="sk-block" /> : (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Produit</th><th>Rayon</th><th>Prix (€)</th><th>Stock</th><th /></tr></thead>
            <tbody>{data?.items.map((p) => <ProductRow key={`${p._id}-${p.price}-${p.stock}`} product={p} onChanged={reload} />)}</tbody>
          </table>
        </div>
      )}
      {data && data.pages > 1 && <Pager page={page} pages={data.pages} onPage={setPage} />}
    </section>
  );
}
