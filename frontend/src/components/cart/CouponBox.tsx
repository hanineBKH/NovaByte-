import { FormEvent, useState } from 'react';
import { Tag, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { Cart } from '../../types';

export default function CouponBox({ cart }: { cart: Cart }) {
  const { applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    if (await applyCoupon(code)) setCode('');
    setBusy(false);
  };

  if (cart.coupon) {
    return (
      <div className="coupon applied">
        <Tag size={16} aria-hidden />
        <span>
          <strong>{cart.coupon.code}</strong>
          {cart.coupon.description && <span className="muted small"> · {cart.coupon.description}</span>}
        </span>
        <button className="icon-btn" onClick={removeCoupon} aria-label={`Retirer le code ${cart.coupon.code}`}>
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div>
      <form className="coupon" onSubmit={submit}>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code promo" aria-label="Code promo" autoCapitalize="characters" />
        <button className="btn btn-ghost btn-sm" disabled={busy || !code.trim()}>
          Appliquer
        </button>
      </form>
      {cart.couponWarning && <p className="form-error small" role="alert">{cart.couponWarning}</p>}
    </div>
  );
}
