import Stripe from 'stripe';
import { config } from '../lib/config.js';

let stripeClient = null;

function getStripe() {
  if (!config.stripe.secretKey) {
    throw new Error('STRIPE_SECRET_KEY não configurada');
  }
  if (!stripeClient) {
    stripeClient = new Stripe(config.stripe.secretKey);
  }
  return stripeClient;
}

export async function createPaymentIntent({ orderId, email, name, amount }) {
  const stripe = getStripe();
  const intent = await stripe.paymentIntents.create({
    amount,
    currency: 'brl',
    automatic_payment_methods: { enabled: true },
    metadata: { orderId, email, name },
    receipt_email: email,
    description: config.product.name,
  });
  return intent;
}

export async function retrievePaymentIntent(paymentIntentId) {
  const stripe = getStripe();
  return stripe.paymentIntents.retrieve(paymentIntentId);
}

export function constructWebhookEvent(payload, signature) {
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    config.stripe.webhookSecret
  );
}

export function getPublishableKey() {
  return config.stripe.publishableKey;
}
