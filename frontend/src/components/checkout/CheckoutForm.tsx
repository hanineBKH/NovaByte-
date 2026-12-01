import { FormEvent, useState } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Lock } from 'lucide-react';
import { formatPrice } from '../../lib/format';

interface Props {
  orderId: string;
  amount: number;
  onBack: () => void;
}

/** Formulaire de paiement : le champ carte est un iframe Stripe (PaymentElement), les données de carte ne transitent jamais par notre serveur. */
export default function CheckoutForm({ orderId, amount, onBack }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/confirmation/${orderId}` },
    });

    // confirmPayment ne revient ici qu'en cas d'erreur immédiate (carte refusée, champ invalide...) ; sinon Stripe redirige.
    setError(stripeError.message ?? 'Le paiement a échoué. Vérifiez vos informations de carte.');
    setPaying(false);
  };

  return (
    <form onSubmit={submit} className="pay-form">
      <PaymentElement options={{ layout: 'tabs' }} />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary btn-lg btn-block" disabled={!stripe || paying}>
        <Lock size={17} />
        {paying ? 'Paiement en cours…' : `Payer ${formatPrice(amount)}`}
      </button>
      <button type="button" className="link-btn center" onClick={onBack} disabled={paying}>
        Modifier mes informations de livraison
      </button>
      <p className="muted small center">Mode test : utilisez la carte 4242 4242 4242 4242, une date future et un CVC quelconque.</p>
    </form>
  );
}
