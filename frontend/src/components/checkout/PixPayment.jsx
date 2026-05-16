import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function PixPayment({ pixData, onSuccess, onError }) {
  const [copied, setCopied] = useState(false);
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    if (!pixData?.paymentId) return;

    const interval = setInterval(async () => {
      try {
        const status = await api.pixStatus(pixData.paymentId);
        if (status.status === 'approved') {
          setPolling(false);
          clearInterval(interval);
          onSuccess(pixData.orderId);
        }
      } catch {
        /* keep polling */
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [pixData, onSuccess]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onError('Não foi possível copiar o código');
    }
  };

  return (
    <div className="space-y-4 text-center">
      {pixData.qrCodeBase64 ? (
        <img
          src={`data:image/png;base64,${pixData.qrCodeBase64}`}
          alt="QR Code PIX"
          className="mx-auto h-48 w-48 rounded-lg bg-white p-2"
        />
      ) : (
        <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-lg bg-bg-elevated text-cream-muted">
          QR Code PIX
        </div>
      )}

      <p className="text-sm text-cream-muted">
        Escaneie o QR Code ou copie o código abaixo. Aguardando pagamento...
      </p>

      <div className="flex gap-2">
        <input
          readOnly
          value={pixData.qrCode || ''}
          className="flex-1 truncate rounded-lg border border-outline/50 bg-bg px-3 py-2 text-xs text-cream"
        />
        <button
          type="button"
          onClick={copyCode}
          className="shrink-0 rounded-lg bg-gold/20 px-4 py-2 text-sm font-medium text-gold"
        >
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>

      {polling && (
        <p className="flex items-center justify-center gap-2 text-sm text-gold">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold" />
          Verificando pagamento automaticamente...
        </p>
      )}
    </div>
  );
}
