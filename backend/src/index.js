import express from 'express';
import cors from 'cors';
import { config } from './lib/config.js';
import checkoutRoutes from './routes/checkout.js';
import webhookRoutes, { stripeWebhookHandler } from './routes/webhooks.js';

const app = express();

app.use(
  cors({
    origin: [config.frontendUrl, /\.vercel\.app$/],
    credentials: true,
  })
);

app.post(
  '/api/webhook/stripe',
  express.raw({ type: 'application/json' }),
  stripeWebhookHandler
);

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'memoria-olfativa-api' });
});

app.use('/api/checkout', checkoutRoutes);
app.use('/api/webhook', webhookRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(config.port, () => {
  console.log(`API rodando em http://localhost:${config.port}`);
});
