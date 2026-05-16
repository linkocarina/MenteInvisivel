import { prisma } from '../lib/prisma.js';
import { sendWhatsAppDelivery } from './whatsapp.js';
import { sendDeliveryEmail } from './email.js';

export async function fulfillOrder(orderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new Error(`Pedido não encontrado: ${orderId}`);
  }

  if (order.deliveredAt) {
    return { order, alreadyDelivered: true };
  }

  const results = { whatsapp: null, email: null };

  try {
    results.whatsapp = await sendWhatsAppDelivery({
      phone: order.phone,
      name: order.name,
    });
  } catch (err) {
    console.error('[delivery] WhatsApp falhou:', err.message);
    results.whatsapp = { error: err.message };
  }

  try {
    results.email = await sendDeliveryEmail({
      email: order.email,
      name: order.name,
    });
  } catch (err) {
    console.error('[delivery] Email falhou:', err.message);
    results.email = { error: err.message };
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'paid',
      deliveredAt: new Date(),
    },
  });

  return { order: updated, results, alreadyDelivered: false };
}

export async function markOrderPaid(orderId, paymentId) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: 'paid',
      paymentId: paymentId || undefined,
    },
  });
  return fulfillOrder(order.id);
}
