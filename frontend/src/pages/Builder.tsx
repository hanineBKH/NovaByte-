import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, ChevronDown, CircleAlert, Gamepad2, PiggyBank, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { productService } from '../services/productService';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { SLOTS, analyzeBuild, checkCandidate, type Build, type SlotKey } from '../lib/compat';
import { chips } from '../lib/specs';
import { formatPrice } from '../lib/format';
import type { Product } from '../types';
import ProductArt from '../components/ui/ProductArt';
import { ErrorState, Skeleton } from '../components/ui/Misc';

// Configurations prêtes à l'emploi (identifiées par le slug des produits du seed)
const PRESETS = [
  {
    name: 'Gamer 1440p',
    icon: <Gamepad2 size={17} />,
    slugs: ['amd-ryzen-7-7800x3d', 'asus-tuf-gaming-b650-plus-wifi', 'corsair-vengeance-32-go-2-16-ddr5-6000', 'nvidia-geforce-rtx-4070-super-12-go-asus-dual', 'samsung-990-pro-1-to-nvme-pcie-4-0', 'corsair-rm750e-750-w-80-gold', 'fractal-design-north-bois-de-chene'],
  },
  {
    name: 'Petit budget DDR4',
    icon: <PiggyBank size={17} />,
    slugs: ['intel-core-i5-14600k', 'gigabyte-b760m-ds3h-ddr4', 'corsair-vengeance-lpx-32-go-2-16-ddr4-3600', 'nvidia-geforce-rtx-4060-8-go-msi-ventus-2x', 'crucial-p3-plus-1-to-nvme-pcie-4-0', 'msi-mag-a650bn-650-w-80-bronze', 'thermaltake-versa-h18'],
  },
];

export default function Builder() {
  const { data, loading, error, reload } = useAsync(() => productService.list({ limit: 100 }), []);
  const { addMany } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [build, setBuild] = useState<Build>({});
  const [open, setOpen] = useState<SlotKey | null>('cpu');
  const [adding, setAdding] = useState(false);

  const products = data?.items ?? [];
  const bySlot = useMemo(() => {
    const map = {} as Record<SlotKey, Product[]>;
    SLOTS.forEach((s) => (map[s.key] = products.filter((p) => p.category === s.key).sort((a, b) => a.price - b.price)));
    return map;
  }, [products]);

  const analysis = analyzeBuild(build);
  const outOfStock = Object.values(build).some((p) => p && p.stock <= 0);
  const canAdd = analysis.complete && analysis.compatible && !outOfStock;

  const choose = (slot: SlotKey, product: Product) => {
    const next = { ...build, [slot]: product };
    setBuild(next);
    const following = SLOTS.find((s) => !next[s.key]);
    setOpen(following ? following.key : null);
  };
  const clear = (slot: SlotKey) => setBuild((b) => ({ ...b, [slot]: undefined }));

  const applyPreset = (slugs: string[]) => {
    const next: Build = {};
    slugs.forEach((slug) => {
      const p = products.find((x) => x.slug === slug);
      if (p) next[p.category as SlotKey] = p;
    });
    setBuild(next);
    setOpen(null);
  };

  const addToCart = async () => {
    setAdding(true);
    const ok = await addMany(Object.values(build).filter((p): p is Product => !!p).map((p) => ({ productId: p._id })));
    setAdding(false);
    if (ok) {
      notify('Configuration ajoutée au panier');
      navigate('/panier');
    }
  };

  if (error) return <div className="container page"><ErrorState message={error} onRetry={reload} /></div>;

  const psuW = build.psu ? Number(build.psu.specs.wattage) : 0;
  const meterMax = Math.max(psuW, analysis.recommended, 1);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Configurateur PC</h1>
        <p className="muted">Choisissez vos pièces : celles qui ne vont pas avec votre sélection sont grisées, avec la raison.</p>
      </header>

      <div className="presets" aria-label="Configurations prêtes à l'emploi">
        <span className="muted">Partir d'une base :</span>
        {PRESETS.map((p) => (
          <button key={p.name} className="btn btn-ghost btn-sm" onClick={() => applyPreset(p.slugs)} disabled={loading}>
            {p.icon}
            {p.name}
          </button>
        ))}
        <button className="link-btn" onClick={() => { setBuild({}); setOpen('cpu'); }} disabled={Object.keys(build).length === 0}>
          <RotateCcw size={15} />
          Tout effacer
        </button>
      </div>

      <div className="builder">
        <ol className="slots">
          {SLOTS.map((slot) => {
            const chosen = build[slot.key];
            const isOpen = open === slot.key;
            return (
              <li key={slot.key} className={`slot ${chosen ? 'filled' : ''} ${isOpen ? 'open' : ''}`}>
                <div className="slot-head">
                  <button className="slot-toggle" onClick={() => setOpen(isOpen ? null : slot.key)} aria-expanded={isOpen}>
                    <span className="slot-state" aria-hidden>{chosen ? <Check size={15} /> : null}</span>
                    <span className="slot-title">
                      <strong>{slot.label}</strong>
                      <span className="muted small">{chosen ? chosen.name : slot.hint}</span>
                    </span>
                    {chosen && <span className="slot-price">{formatPrice(chosen.price)}</span>}
                    <ChevronDown size={18} className="chev" aria-hidden />
                  </button>
                  {chosen && (
                    <button className="icon-btn" onClick={() => clear(slot.key)} aria-label={`Retirer ${chosen.name}`}>
                      <X size={17} />
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="options">
                    {loading ? (
                      <Skeleton className="sk-block" />
                    ) : (
                      bySlot[slot.key].map((p) => {
                        const verdict = checkCandidate(build, p, slot.key);
                        const soldOut = p.stock <= 0;
                        const disabled = !verdict.ok || soldOut;
                        return (
                          <button key={p._id} className={`option ${chosen?._id === p._id ? 'selected' : ''}`} disabled={disabled} onClick={() => choose(slot.key, p)}>
                            <span className="option-art"><ProductArt category={p.category} accent={p.accent} variant={String(p.specs.type ?? '')} /></span>
                            <span className="option-text">
                              <strong>{p.name}</strong>
                              <span className="muted small">{chips(p).join(' · ')}</span>
                              {!verdict.ok && <span className="incompat"><CircleAlert size={13} />{verdict.reason}</span>}
                              {verdict.ok && soldOut && <span className="incompat">Rupture de stock</span>}
                            </span>
                            <span className="price">{formatPrice(p.price)}</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <aside className="card build-summary" aria-label="Résumé de la configuration">
          <h2>Votre configuration</h2>

          <div className="power">
            <div className="power-top">
              <span>Consommation estimée</span>
              <strong>{analysis.power} W</strong>
            </div>
            <div className="meter" aria-hidden>
              <span className="meter-use" style={{ width: `${Math.min(100, (analysis.power / meterMax) * 100)}%` }} />
              {psuW > 0 && <span className="meter-psu" style={{ left: `${Math.min(100, (psuW / meterMax) * 100)}%` }} />}
            </div>
            <p className="muted small">Alimentation recommandée : {analysis.recommended} W{psuW > 0 && ` · choisie : ${psuW} W`}</p>
          </div>

          <ul className="messages" aria-live="polite">
            {analysis.messages.length === 0 && <li className="msg info">Choisissez au moins deux pièces pour lancer les vérifications.</li>}
            {analysis.messages.map((m) => (
              <li key={m.text} className={`msg ${m.level}`}>
                {m.level === 'ok' ? <Check size={16} /> : m.level === 'warn' ? <AlertTriangle size={16} /> : <CircleAlert size={16} />}
                <span>{m.text}</span>
              </li>
            ))}
          </ul>

          {analysis.missing.length > 0 && Object.keys(build).length > 0 && <p className="muted small">Il manque : {analysis.missing.join(', ')}.</p>}

          <div className="build-total">
            <span>Total des pièces</span>
            <strong>{formatPrice(analysis.total)}</strong>
          </div>
          <button className="btn btn-primary btn-lg btn-block" disabled={!canAdd || adding} onClick={addToCart}>
            <ShoppingBag size={18} />
            {adding ? 'Ajout en cours…' : 'Ajouter la configuration au panier'}
          </button>
          {!canAdd && Object.keys(build).length > 0 && (
            <p className="muted small center">{!analysis.compatible ? 'Corrigez les incompatibilités pour continuer.' : outOfStock ? 'Une pièce est en rupture de stock.' : 'Complétez les 7 pièces pour continuer.'}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
