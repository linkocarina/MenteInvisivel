import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 3001,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  product: {
    name: process.env.PRODUCT_NAME || 'Memória Olfativa e Gustativa',
    priceCents: Number(process.env.PRODUCT_PRICE_CENTS) || 4790,
    downloadUrl: process.env.PRODUCT_DOWNLOAD_URL || '',
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
  },
  mercadoPago: {
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
  },
  whatsapp: {
    provider: process.env.WHATSAPP_PROVIDER || 'evolution',
    evolution: {
      url: process.env.EVOLUTION_API_URL || '',
      apiKey: process.env.EVOLUTION_API_KEY || '',
      instance: process.env.EVOLUTION_INSTANCE || '',
    },
    zapi: {
      instanceId: process.env.ZAPI_INSTANCE_ID || '',
      token: process.env.ZAPI_TOKEN || '',
      clientToken: process.env.ZAPI_CLIENT_TOKEN || '',
    },
  },
  email: {
    provider: process.env.EMAIL_PROVIDER || 'resend',
    from: process.env.EMAIL_FROM || 'Pedro Lucas <contato@example.com>',
    resendApiKey: process.env.RESEND_API_KEY || '',
    smtp: {
      host: process.env.SMTP_HOST || '',
      port: Number(process.env.SMTP_PORT) || 587,
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  },
};
