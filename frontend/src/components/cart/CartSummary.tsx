import type { ReactNode } from 'react';
import { Truck } from 'lucide-react';
import type { Cart } from '../../types';
import CouponBox from './CouponBox';
import { formatPrice } from '../../lib/format';

export default function CartSummary({ cart, children, couponEditable = false }: { cart: Cart; children?: ReactNode; couponEditable?: boolean }) {
  const remaining = Math.max(0, cart.freeShippingThreshold - cart.subtotal);
  const progress = Math.min(100, (cart.subtotal / cart.freeShippingThreshold) * 100);

  return (
    <div className="summary">
      <div className="ship-progress">
        <div className="ship-text">
          <Truck size={16} aria-hidden />
          {remaining > 0 ? (
            <span>
              Plus que <strong>{formatPrice(remaining)}</strong> pour la livraison offerte
            </span>
          ) : (
            <span>
              <strong>Livraison offerte</strong> sur cette commande
            </span>
          )}
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      {couponEditable && <CouponBox cart={cart} />}
      <dl className="totals">
        <div>
          <dt>Sous-total</dt>
          <dd>{formatPrice(cart.subtotal)}</dd>
        </div>
        {cart.discount > 0 && (
          <div className="discount">
            <dt>Remise{cart.coupon ? ` (${cart.coupon.code})` : ''}</dt>
            <dd>−{formatPrice(cart.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Livraison</dt>
          <dd>{cart.shipping === 0 ? 'Offerte' : formatPrice(cart.shipping)}</dd>
        </div>
        <div className="grand">
          <dt>Total TTC</dt>
          <dd>{formatPrice(cart.total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}
