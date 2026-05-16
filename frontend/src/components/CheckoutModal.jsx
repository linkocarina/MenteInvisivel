import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { api } from '../lib/api';
import { maskPhone, maskCpf } from '../utils/masks';
import CardPaymentForm from './checkout/CardPaymentForm';
import PixPayment from './checkout/PixPayment';

export default function CheckoutModal({ open, onClose, config, onSuccess }) {
  const [tab, setTab] = useState('pix');
  const [form, setForm] = useState({ name: '', email: '', phone: '', cpf: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [orderId, setOrderId] = useState('');
  const [pixData, setPixData] = useState(null);
  const [stripePromise, setStripePromise] = useState(null);

  useEffect(() => {
    if (config?.stripePublishableKey) {
      setStripePromise(loadStripe(config.stripePublishableKey));
    }
    if (config?.hasMercadoPago) setTab('pix');
    else if (config?.hasStripe) setTab('card');
  }, [config]);

  useEffect(() => {
    if (!open) {
      setPixData(null);
      setClientSecret('');
      setOrderId('');
      setError('');
      setTab('pix');
    }
  }, [open]);

  const update = (field) => (e) => {
    let value = e.target.value;
    if (field === 'phone') value = maskPhone(value);
    if (field === 'cpf') value = maskCpf(value);
    setForm((f) => ({ ...f, [field]: value }));
  };

  const validateForm = () => {
    if (!form.name.trim() || form.name.length < 3) return 'Informe seu nome completo';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'E-mail inválido';
    if (form.phone.replace(/\D/g, '').length < 10) return 'Telefone inválido';
    return null;
  };

  const startPix = async () => {
    const err = validateForm();
    if (err) return setError(err);

    setLoading(true);
    setError('');
    try {
      const data = await api.generatePix(form);
      setPixData(data);
      setOrderId(data.orderId);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const startCard = async () => {
    const err = validateForm();
    if (err) return setError(err);

    setLoading(true);
    setError('');
    try {
      const data = await api.createIntent(form);
      setClientSecret(data.clientSecret);
      setOrderId(data.orderId);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (newTab) => {
    setTab(newTab);
    setPixData(null);
    setClientSecret('');
    setError('');
  };

  const showForm = !pixData && !clientSecret;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed inset-x-0 bottom-0 z-[101] max-h-[92vh] overflow-y-auto rounded-t-3xl border border-outline/30 bg-bg-elevated shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline/20 bg-bg-elevated/95 px-6 py-4 backdrop-blur">
              <h3 className="font-display text-2xl text-gold">Finalizar compra</h3>
              <button
                type="button"
                onClick={onClose}
                className="text-2xl text-cream-muted hover:text-cream"
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-6 pb-10">
              <p className="mb-6 text-center text-cream-muted">
                {config?.productName} —{' '}
                <span className="font-semibold text-gold">{config?.priceFormatted}</span>
              </p>

              {showForm && (
                <div className="mb-6 space-y-3">
                  <input
                    placeholder="Nome completo"
                    value={form.name}
                    onChange={update('name')}
                    className="w-full rounded-xl border border-outline/40 bg-bg px-4 py-3 text-cream outline-none focus:border-gold"
                  />
                  <input
                    type="email"
                    placeholder="E-mail"
                    value={form.email}
                    onChange={update('email')}
                    className="w-full rounded-xl border border-outline/40 bg-bg px-4 py-3 text-cream outline-none focus:border-gold"
                  />
                  <input
                    placeholder="Telefone (WhatsApp)"
                    value={form.phone}
                    onChange={update('phone')}
                    className="w-full rounded-xl border border-outline/40 bg-bg px-4 py-3 text-cream outline-none focus:border-gold"
                  />
                  <input
                    placeholder="CPF (opcional — nota fiscal)"
                    value={form.cpf}
                    onChange={update('cpf')}
                    className="w-full rounded-xl border border-outline/40 bg-bg px-4 py-3 text-cream outline-none focus:border-gold"
                  />
                </div>
              )}

              {showForm && (
                <div className="mb-6 flex rounded-xl border border-outline/30 p-1">
                  {config?.hasMercadoPago && (
                    <button
                      type="button"
                      onClick={() => handleTabChange('pix')}
                      className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                        tab === 'pix' ? 'bg-orange text-cream' : 'text-cream-muted'
                      }`}
                    >
                      PIX
                    </button>
                  )}
                  {config?.hasStripe && (
                    <button
                      type="button"
                      onClick={() => handleTabChange('card')}
                      className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                        tab === 'card' ? 'bg-orange text-cream' : 'text-cream-muted'
                      }`}
                    >
                      Cartão
                    </button>
                  )}
                </div>
              )}

              {error && (
                <p className="mb-4 rounded-lg bg-red-900/30 px-4 py-2 text-sm text-red-300">{error}</p>
              )}

              {showForm && tab === 'pix' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={startPix}
                  className="w-full rounded-xl bg-orange py-4 font-semibold text-cream disabled:opacity-50"
                >
                  {loading ? 'Gerando PIX...' : 'Gerar QR Code PIX'}
                </button>
              )}

              {showForm && tab === 'card' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={startCard}
                  className="w-full rounded-xl bg-orange py-4 font-semibold text-cream disabled:opacity-50"
                >
                  {loading ? 'Preparando...' : 'Continuar para pagamento'}
                </button>
              )}

              {pixData && (
                <PixPayment
                  pixData={pixData}
                  onSuccess={onSuccess}
                  onError={setError}
                />
              )}

              {clientSecret && stripePromise && (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'night', variables: { colorPrimary: '#c45c26', colorBackground: '#0f0d0b', colorText: '#f5e6d3' } } }}>
                  <CardPaymentForm
                    clientSecret={clientSecret}
                    orderId={orderId}
                    onSuccess={onSuccess}
                    onError={setError}
                  />
                </Elements>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
