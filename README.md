# Memória Olfativa e Gustativa — Funil de Vendas

Funil completo para o ebook de Pedro Lucas: landing animada, checkout (cartão + PIX), entrega automática via WhatsApp e e-mail.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend | React, Vite, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express |
| Banco | PostgreSQL + Prisma |
| Pagamentos | Stripe (cartão) + Mercado Pago (PIX) |
| WhatsApp | Evolution API ou Z-API |
| E-mail | Resend ou Nodemailer |
| Deploy | Vercel (frontend) + Railway (backend) |

## Estrutura

```
├── frontend/     # Landing + checkout modal + página de sucesso
├── backend/      # API REST + webhooks + entrega
└── index.html    # Protótipo estático anterior (referência)
```

## Configuração local

### 1. Banco de dados

Crie um PostgreSQL e configure `backend/.env` (copie de `backend/.env.example`):

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
```

### 2. Backend

```bash
cd backend
npm run dev
# http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
# http://localhost:5173
```

### 4. Tudo junto (raiz)

```bash
npm install
npm run install:all
npm run dev
```

## Variáveis essenciais

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | PostgreSQL |
| `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` | Cartão de crédito |
| `MERCADOPAGO_ACCESS_TOKEN` | PIX |
| `PRODUCT_DOWNLOAD_URL` | Link do PDF/ebook |
| `EVOLUTION_API_*` ou `ZAPI_*` | WhatsApp |
| `RESEND_API_KEY` | E-mail de backup |
| `FRONTEND_URL` | URL do site (CORS) |

## Fluxo de pagamento

1. CTA na landing → modal de checkout (slide up)
2. **PIX**: gera QR no Mercado Pago → polling a cada 3s → entrega automática
3. **Cartão**: Stripe PaymentIntent → `confirmPayment` → webhook + confirmação → entrega
4. Redirecionamento para `/sucesso?orderId=...`

## Deploy

### Railway (backend)

1. Novo projeto → conectar repositório → root: `backend/`
2. Adicionar PostgreSQL plugin → copiar `DATABASE_URL`
3. Configurar todas as variáveis de `backend/.env.example`
4. Webhooks:
   - Stripe: `https://sua-api.railway.app/api/webhook/stripe`
   - Mercado Pago: `https://sua-api.railway.app/api/webhook/mercadopago`

### Vercel (frontend)

1. Root: `frontend/`
2. `VITE_API_URL=https://sua-api.railway.app`
3. `VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...`

## Endpoints da API

| Método | Rota | Função |
|--------|------|--------|
| GET | `/api/checkout/config` | Preço e chaves públicas |
| POST | `/api/checkout/create-intent` | PaymentIntent Stripe |
| POST | `/api/checkout/pix-generate` | QR Code PIX |
| GET | `/api/checkout/pix-status/:id` | Status do PIX |
| POST | `/api/checkout/confirm-card` | Confirma e entrega (cartão) |
| POST | `/api/webhook/stripe` | Webhook Stripe |
| POST | `/api/webhook/mercadopago` | Webhook Mercado Pago |

## Entrega do produto

Após pagamento aprovado:

1. Mensagem WhatsApp com link de download (Evolution/Z-API)
2. E-mail com botão de download (Resend/SMTP)
3. Campo `deliveredAt` atualizado no banco

---

© Pedro Lucas · Memória Olfativa e Gustativa
