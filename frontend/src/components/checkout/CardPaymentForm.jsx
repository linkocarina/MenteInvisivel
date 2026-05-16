import { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { api } from '../../lib/api';

export default function CardPaymentForm({ clientSecret, orderId, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/sucesso?orderId=${orderId}`,
        },
        redirect: 'if_required',
      });

      if (error) {
        onError(error.message);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        await api.confirmCard({ orderId, paymentIntentId: paymentIntent.id });
        onSuccess(orderId);
      }
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: 'tabs',
        }}
      />
      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full rounded-xl bg-orange py-3 font-semibold text-cream disabled:opacity-50"
      >
        {loading ? 'Processando...' : 'Pagar com cartão'}
      </button>
    </form>
  );
}
