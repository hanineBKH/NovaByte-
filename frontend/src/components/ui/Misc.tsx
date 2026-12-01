import { Minus, Plus, Star } from 'lucide-react';
import type { ReactNode } from 'react';

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="stars" aria-label={`Note ${rating.toFixed(1)} sur 5`}>
      <Star size={14} fill="currentColor" aria-hidden />
      <strong>{rating.toFixed(1)}</strong>
      {reviews !== undefined && <span className="muted">({reviews})</span>}
    </span>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="stock stock-out">Rupture de stock</span>;
  if (stock <= 3) return <span className="stock stock-low">Plus que {stock} en stock</span>;
  return <span className="stock stock-in">En stock</span>;
}

interface StepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (n: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({ value, min = 1, max, onChange, disabled, label = 'Quantité' }: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Diminuer la quantité" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>
        <Minus size={15} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="Augmenter la quantité" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={15} />
      </button>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export function ProductCardSkeleton() {
  return (
    <div className="card product-card" aria-hidden>
      <Skeleton className="sk-art" />
      <Skeleton className="sk-line" />
      <Skeleton className="sk-line short" />
      <Skeleton className="sk-line" />
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h2>{title}</h2>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="empty" role="alert">
      <h2>Chargement impossible</h2>
      <p className="muted">{message}</p>
      {onRetry && (
        <button className="btn btn-ghost" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Spinner({ label = 'Chargement' }: { label?: string }) {
  return <span className="spinner" role="status" aria-label={label} />;
}
