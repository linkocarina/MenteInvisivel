import { config } from '../lib/config.js';

function normalizePhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('55')) return digits;
  return `55${digits}`;
}

function buildDeliveryMessage({ name, downloadUrl }) {
  return (
    `Olá, ${name.split(' ')[0]}! 🌿\n\n` +
    `Obrigado por adquirir *${config.product.name}*.\n\n` +
    `Seu acesso ao ebook está pronto:\n${downloadUrl}\n\n` +
    `Guarde este link — ele é pessoal e intransferível.\n\n` +
    `Bons estudos!\nPedro Lucas`
  );
}

async function sendViaEvolution(phone, message) {
  const { url, apiKey, instance } = config.whatsapp.evolution;
  if (!url || !apiKey || !instance) {
    throw new Error('Evolution API não configurada');
  }

  const endpoint = `${url.replace(/\/$/, '')}/message/sendText/${instance}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: apiKey,
    },
    body: JSON.stringify({
      number: normalizePhone(phone),
      text: message,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Evolution API: ${res.status} ${err}`);
  }
  return res.json();
}

async function sendViaZapi(phone, message) {
  const { instanceId, token, clientToken } = config.whatsapp.zapi;
  if (!instanceId || !token) {
    throw new Error('Z-API não configurada');
  }

  const endpoint = `https://api.z-api.io/instances/${instanceId}/token/${token}/send-text`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(clientToken && { 'Client-Token': clientToken }),
    },
    body: JSON.stringify({
      phone: normalizePhone(phone),
      message,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Z-API: ${res.status} ${err}`);
  }
  return res.json();
}

export async function sendWhatsAppDelivery({ phone, name }) {
  const downloadUrl = config.product.downloadUrl;
  if (!downloadUrl) {
    console.warn('[whatsapp] PRODUCT_DOWNLOAD_URL não definida — mensagem omitida');
    return { skipped: true };
  }

  const message = buildDeliveryMessage({ name, downloadUrl });

  if (config.whatsapp.provider === 'zapi') {
    return sendViaZapi(phone, message);
  }
  return sendViaEvolution(phone, message);
}

export async function sendWhatsAppSupportMessage(phone, text) {
  const message = text || 'Olá! Preciso de ajuda com minha compra do ebook Memória Olfativa e Gustativa.';
  if (config.whatsapp.provider === 'zapi') {
    return sendViaZapi(phone, message);
  }
  return sendViaEvolution(phone, message);
}
