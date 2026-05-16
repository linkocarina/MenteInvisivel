const API_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro na requisição');
  return data;
}

export const api = {
  getConfig: () => request('/api/checkout/config'),
  createIntent: (body) =>
    request('/api/checkout/create-intent', { method: 'POST', body: JSON.stringify(body) }),
  generatePix: (body) =>
    request('/api/checkout/pix-generate', { method: 'POST', body: JSON.stringify(body) }),
  pixStatus: (paymentId) => request(`/api/checkout/pix-status/${paymentId}`),
  confirmCard: (body) =>
    request('/api/checkout/confirm-card', { method: 'POST', body: JSON.stringify(body) }),
  getOrder: (orderId) => request(`/api/checkout/order/${orderId}`),
};
