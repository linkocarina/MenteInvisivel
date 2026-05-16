import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { constructWebhookEvent } from '../services/stripe.js';
import { fulfillOrder } from '../services/delivery.js';

export async function stripeWebhookHandler(req, res) {
  const signature = req.headers['stripe-signature'];

  try {
    const event = constructWebhookEvent(req.body, signature);

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const orderId = intent.metadata?.orderId;

      if (orderId) {
        await prisma.order.updateMany({
          where: { id: orderId },
          data: { paymentId: intent.id, status: 'paid' },
        });
        await fulfillOrder(orderId);
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('[webhook/stripe]', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
}

const router = Router();

router.post('/mercadopago', async (req, res) => {
  try {
    const { type, data } = req.body;

    if (type === 'payment' && data?.id) {
      const { getPaymentStatus } = await import('../services/mercadopago.js');
      const payment = await getPaymentStatus(String(data.id));

      if (payment.status === 'approved' && payment.externalReference) {
        const order = await prisma.order.findUnique({
          where: { id: payment.externalReference },
        });

        if (order && order.status !== 'paid') {
          await prisma.order.update({
            where: { id: order.id },
            data: { paymentId: payment.id, status: 'paid' },
          });
          await fulfillOrder(order.id);
        }
      }
    }

    res.status(200).send('OK');
  } catch (err) {
    console.error('[webhook/mercadopago]', err);
    res.status(500).send('Error');
  }
});

export default router;
