import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { createPaymentIntent, getPublishableKey } from '../services/stripe.js';
import { createPixPayment, getPaymentStatus } from '../services/mercadopago.js';
import { fulfillOrder } from '../services/delivery.js';

const router = Router();

function validateCustomer({ name, email, phone }) {
  if (!name?.trim() || name.trim().length < 3) {
    return 'Nome completo é obrigatório';
  }
  if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'E-mail inválido';
  }
  const phoneDigits = (phone || '').replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    return 'Telefone (WhatsApp) inválido';
  }
  return null;
}

router.get('/config', (_req, res) => {
  res.json({
    productName: config.product.name,
    priceCents: config.product.priceCents,
    priceFormatted: (config.product.priceCents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }),
    stripePublishableKey: getPublishableKey(),
    hasStripe: Boolean(config.stripe.secretKey),
    hasMercadoPago: Boolean(config.mercadoPago.accessToken),
  });
});

router.post('/create-intent', async (req, res) => {
  try {
    const { name, email, phone, cpf } = req.body;
    const error = validateCustomer({ name, email, phone });
    if (error) return res.status(400).json({ error });

    const amount = config.product.priceCents;

    const order = await prisma.order.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone,
        cpf: cpf?.replace(/\D/g, '') || null,
        amount,
        method: 'card',
        status: 'pending',
      },
    });

    const intent = await createPaymentIntent({
      orderId: order.id,
      email: order.email,
      name: order.name,
      amount,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentId: intent.id },
    });

    res.json({
      orderId: order.id,
      clientSecret: intent.client_secret,
      paymentIntentId: intent.id,
    });
  } catch (err) {
    console.error('[checkout/create-intent]', err);
    res.status(500).json({ error: err.message || 'Erro ao criar pagamento' });
  }
});

router.post('/pix-generate', async (req, res) => {
  try {
    const { name, email, phone, cpf } = req.body;
    const error = validateCustomer({ name, email, phone });
    if (error) return res.status(400).json({ error });

    const amount = config.product.priceCents;

    const order = await prisma.order.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone,
        cpf: cpf?.replace(/\D/g, '') || null,
        amount,
        method: 'pix',
        status: 'pending',
      },
    });

    const pix = await createPixPayment({
      orderId: order.id,
      email: order.email,
      name: order.name,
      amount,
      cpf,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentId: pix.paymentId },
    });

    res.json({
      orderId: order.id,
      paymentId: pix.paymentId,
      qrCode: pix.qrCode,
      qrCodeBase64: pix.qrCodeBase64,
      status: pix.status,
    });
  } catch (err) {
    console.error('[checkout/pix-generate]', err);
    res.status(500).json({ error: err.message || 'Erro ao gerar PIX' });
  }
});

router.get('/pix-status/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const mpStatus = await getPaymentStatus(paymentId);

    const order = await prisma.order.findFirst({
      where: { paymentId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const approved = mpStatus.status === 'approved';

    if (approved && order.status !== 'paid') {
      const result = await fulfillOrder(order.id);
      return res.json({
        status: 'approved',
        orderId: order.id,
        delivered: Boolean(result.order.deliveredAt),
      });
    }

    res.json({
      status: mpStatus.status,
      orderId: order.id,
      delivered: Boolean(order.deliveredAt),
    });
  } catch (err) {
    console.error('[checkout/pix-status]', err);
    res.status(500).json({ error: err.message || 'Erro ao consultar PIX' });
  }
});

router.post('/confirm-card', async (req, res) => {
  try {
    const { orderId, paymentIntentId } = req.body;
    if (!orderId) return res.status(400).json({ error: 'orderId obrigatório' });

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });

    if (order.status === 'paid') {
      return res.json({ status: 'paid', orderId, delivered: Boolean(order.deliveredAt) });
    }

    const result = await fulfillOrder(order.id);
    res.json({
      status: 'paid',
      orderId: order.id,
      delivered: Boolean(result.order.deliveredAt),
      paymentIntentId,
    });
  } catch (err) {
    console.error('[checkout/confirm-card]', err);
    res.status(500).json({ error: err.message || 'Erro ao confirmar pedido' });
  }
});

router.get('/order/:orderId', async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.orderId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      method: true,
      deliveredAt: true,
      createdAt: true,
    },
  });
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
  res.json(order);
});

export default router;
