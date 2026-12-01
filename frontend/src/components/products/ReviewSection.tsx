import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck, Star } from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { Skeleton } from '../ui/Misc';

function StarRow({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={15} fill={n <= value ? 'currentColor' : 'none'} aria-hidden />
      ))}
    </span>
  );
}

export default function ReviewSection({ slug, onChange }: { slug: string; onChange?: () => void }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const { pathname } = useLocation();
  const { data, loading, error, reload } = useAsync(() => reviewService.list(slug), [slug]);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) return notify('Choisissez une note de 1 à 5 étoiles', 'error');
    setBusy(true);
    try {
      await reviewService.create(slug, { rating, title, comment });
      notify('Merci, votre avis est publié');
      setRating(0);
      setTitle('');
      setComment('');
      reload();
      onChange?.();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const summary = data?.summary;
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Avis clients</h2>

      {loading ? (
        <Skeleton className="sk-block" />
      ) : error ? (
        <p className="form-error">{error}</p>
      ) : (
        <div className="reviews-grid">
          <div className="review-summary">
            <div className="review-score">{summary && summary.count > 0 ? summary.average.toFixed(1) : '–'}</div>
            <StarRow value={Math.round(summary?.average ?? 0)} />
            <p className="muted small">{summary?.count ?? 0} avis</p>
            <ul className="distribution" aria-label="Répartition des notes">
              {([5, 4, 3, 2, 1] as const).map((n) => (
                <li key={n}>
                  <span>{n} ★</span>
                  <div className="bar">
                    <span style={{ width: `${summary && summary.count ? (summary.distribution[n] / summary.count) * 100 : 0}%` }} />
                  </div>
                  <span className="muted small">{summary?.distribution[n] ?? 0}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="review-list">
            {user ? (
              <form className="review-form card" onSubmit={submit}>
                <h3>Donnez votre avis</h3>
                <div className="star-input" role="radiogroup" aria-label="Votre note">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} étoile${n > 1 ? 's' : ''}`} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>
                      <Star size={24} fill={n <= rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre (facultatif)" maxLength={80} aria-label="Titre de l'avis" />
                <textarea required minLength={10} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Votre expérience avec ce produit (10 caractères minimum)" aria-label="Votre avis" rows={3} />
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? 'Publication…' : 'Publier mon avis'}
                </button>
              </form>
            ) : (
              <p className="card review-login">
                <Link to="/connexion" state={{ from: pathname }} className="text-link">
                  Connectez-vous
                </Link>{' '}
                pour donner votre avis sur ce produit.
              </p>
            )}

            {data && data.items.length === 0 && <p className="muted">Aucun avis pour l'instant : soyez le premier à donner le vôtre.</p>}
            <ul>
              {data?.items.map((r) => (
                <li key={r._id} className="review">
                  <div className="review-head">
                    <StarRow value={r.rating} />
                    {r.title && <strong>{r.title}</strong>}
                  </div>
                  <p>{r.comment}</p>
                  <p className="muted small">
                    {r.authorName} · {formatDate(r.createdAt)}
                    {r.verified && (
                      <span className="verified">
                        <BadgeCheck size={14} /> Achat vérifié
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
