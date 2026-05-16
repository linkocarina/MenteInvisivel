import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../lib/api';

export default function SuccessPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    api
      .getOrder(orderId)
      .then(setOrder)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <div className="grain-overlay min-h-screen bg-bg px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-lg rounded-3xl border border-gold/30 bg-bg-card p-10 text-center"
      >
        <span className="text-5xl">🌿</span>
        <h1 className="font-display mt-6 text-4xl text-gold">Pagamento confirmado!</h1>

        {loading ? (
          <p className="mt-4 text-cream-muted">Verificando seu pedido...</p>
        ) : order ? (
          <>
            <p className="mt-4 text-cream-muted leading-relaxed">
              Olá, <strong className="text-cream">{order.name.split(' ')[0]}</strong>! Seu ebook foi
              enviado para seu WhatsApp e para <strong className="text-cream">{order.email}</strong>.
            </p>
            {order.deliveredAt && (
              <p className="mt-2 text-sm text-gold">Entrega realizada com sucesso ✓</p>
            )}
          </>
        ) : (
          <p className="mt-4 text-cream-muted">
            Se você acabou de pagar, o link de download chegará em instantes no WhatsApp e no e-mail.
          </p>
        )}

        <div className="mt-10 space-y-3 text-sm text-cream-muted">
          <p>Não recebeu? Verifique o spam ou entre em contato pelo suporte.</p>
        </div>

        <Link
          to="/"
          className="mt-8 inline-block rounded-full border border-gold/40 px-8 py-3 text-gold hover:bg-gold/10"
        >
          Voltar ao início
        </Link>
      </motion.div>
    </div>
  );
}
