import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PackageSearch, Search, SlidersHorizontal } from 'lucide-react';
import { productService } from '../services/productService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { CATEGORIES, CATEGORY_LABELS, type Category, type ProductQuery } from '../types';
import { formatPrice } from '../lib/format';
import ProductCard from '../components/products/ProductCard';
import { EmptyState, ErrorState, ProductCardSkeleton } from '../components/ui/Misc';

const SORTS: { value: NonNullable<ProductQuery['sort']>; label: string }[] = [
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'rating', label: 'Mieux notés' },
];
const MAX_BUDGET = 1200;

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = (CATEGORIES as string[]).includes(params.get('category') ?? '') ? (params.get('category') as Category) : undefined;
  const sort = (SORTS.find((s) => s.value === params.get('sort'))?.value ?? 'newest') as NonNullable<ProductQuery['sort']>;
  const budget = Number(params.get('max')) || MAX_BUDGET;
  const inStock = params.get('stock') === '1';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [search, setSearch] = useState(q);
  const [slider, setSlider] = useState(budget);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debouncedSearch = useDebounce(search);
  const debouncedBudget = useDebounce(slider, 250);

  const update = (changes: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete('page');
    setParams(next, { replace: true });
  };

  // Champ de recherche -> URL (après debounce) ; URL -> champ (ex. recherche depuis la barre de navigation)
  useEffect(() => {
    if (debouncedSearch !== q) update({ q: debouncedSearch || null });
  }, [debouncedSearch]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    setSearch(q);
  }, [q]);
  useEffect(() => {
    if (debouncedBudget !== budget) update({ max: debouncedBudget >= MAX_BUDGET ? null : String(debouncedBudget) });
  }, [debouncedBudget]); // eslint-disable-line react-hooks/exhaustive-deps

  const query: ProductQuery = { q: q || undefined, category, sort, inStock, page, limit: 12, maxPrice: budget >= MAX_BUDGET ? undefined : budget };
  const { data, loading, error, reload } = useAsync(() => productService.list(query), [q, category, sort, budget, inStock, page]);
  const cats = useAsync(() => productService.categories(), []);
  const counts = Object.fromEntries((cats.data ?? []).map((c) => [c.category, c.count]));

  const reset = () => {
    setSearch('');
    setSlider(MAX_BUDGET);
    setParams({}, { replace: true });
  };
  const hasFilters = !!(q || category || inStock || budget < MAX_BUDGET);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>{category ? CATEGORY_LABELS[category] : 'Catalogue'}</h1>
        <p className="muted">{data ? `${data.total} produit${data.total > 1 ? 's' : ''}` : '\u00a0'}</p>
      </header>

      <div className="catalog">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`} aria-label="Filtres">
          <div className="filter-block">
            <h2>Rayon</h2>
            <ul className="cat-list">
              <li>
                <button className={!category ? 'active' : ''} onClick={() => update({ category: null })}>
                  Tous les produits
                </button>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <button className={category === c ? 'active' : ''} onClick={() => update({ category: c })}>
                    {CATEGORY_LABELS[c]}
                    <span className="muted">{counts[c] ?? ''}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-block">
            <h2>Budget maximum</h2>
            <input type="range" min={50} max={MAX_BUDGET} step={50} value={slider} onChange={(e) => setSlider(Number(e.target.value))} aria-label="Budget maximum" />
            <div className="range-value">{slider >= MAX_BUDGET ? 'Sans limite' : `Jusqu'à ${formatPrice(slider)}`}</div>
          </div>

          <label className="check">
            <input type="checkbox" checked={inStock} onChange={(e) => update({ stock: e.target.checked ? '1' : null })} />
            Uniquement en stock
          </label>

          {hasFilters && (
            <button className="btn btn-ghost btn-block" onClick={reset}>
              Réinitialiser les filtres
            </button>
          )}
        </aside>

        <section className="results" aria-live="polite">
          <div className="toolbar">
            <label className="search-field">
              <Search size={16} aria-hidden />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom ou marque : RTX, Corsair, SSD…" aria-label="Rechercher dans le catalogue" />
            </label>
            <button className="btn btn-ghost filters-toggle" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
              <SlidersHorizontal size={16} />
              Filtres
            </button>
            <label className="sort">
              <span className="sr-only">Trier par</span>
              <select value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : loading ? (
            <div className="grid">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
              {data.pages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) }, false)}>
                    <ChevronLeft size={16} />
                    Précédent
                  </button>
                  <span>
                    Page {data.page} sur {data.pages}
                  </span>
                  <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) }, false)}>
                    Suivant
                    <ChevronRight size={16} />
                  </button>
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              icon={<PackageSearch size={34} />}
              title="Aucun produit ne correspond"
              action={
                <button className="btn btn-primary" onClick={reset}>
                  Réinitialiser les filtres
                </button>
              }
            >
              Essayez un autre mot-clé, élargissez le budget ou changez de rayon.
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
