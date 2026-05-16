import { MercadoPagoConfig, Payment } from 'mercadopago';
import { config } from '../lib/config.js';

let paymentClient = null;

function getPaymentClient() {
  if (!config.mercadoPago.accessToken) {
    throw new Error('MERCADOPAGO_ACCESS_TOKEN não configurado');
  }
  if (!paymentClient) {
    const client = new MercadoPagoConfig({
      accessToken: config.mercadoPago.accessToken,
    });
    paymentClient = new Payment(client);
  }
  return paymentClient;
}

export async function createPixPayment({ orderId, email, name, amount, cpf }) {
  const payment = getPaymentClient();
  const amountDecimal = amount / 100;

  const body = {
    transaction_amount: amountDecimal,
    description: config.product.name,
    payment_method_id: 'pix',
    payer: {
      email,
      first_name: name.split(' ')[0] || name,
      last_name: name.split(' ').slice(1).join(' ') || name,
      ...(cpf && {
        identification: { type: 'CPF', number: cpf.replace(/\D/g, '') },
      }),
    },
    external_reference: orderId,
    notification_url: process.env.MERCADOPAGO_WEBHOOK_URL || undefined,
  };

  const result = await payment.create({ body });
  const tx = result.point_of_interaction?.transaction_data;

  return {
    paymentId: String(result.id),
    status: result.status,
    qrCode: tx?.qr_code || '',
    qrCodeBase64: tx?.qr_code_base64 || '',
    ticketUrl: result.transaction_details?.external_resource_url || '',
  };
}

export async function getPaymentStatus(paymentId) {
  const payment = getPaymentClient();
  const result = await payment.get({ id: paymentId });
  return {
    id: String(result.id),
    status: result.status,
    statusDetail: result.status_detail,
    externalReference: result.external_reference,
  };
}
