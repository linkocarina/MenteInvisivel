import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { config } from '../lib/config.js';

function buildHtml({ name, downloadUrl }) {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"></head>
<body style="font-family: Georgia, serif; background:#161311; color:#f5e6d3; padding:32px;">
  <div style="max-width:560px;margin:0 auto;">
    <h1 style="color:#d4a574;font-size:24px;">Seu ebook está pronto</h1>
    <p>Olá, ${name.split(' ')[0]},</p>
    <p>Obrigado por adquirir <strong>${config.product.name}</strong>.</p>
    <p style="margin:24px 0;">
      <a href="${downloadUrl}" style="display:inline-block;background:#c45c26;color:#fff;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:600;">
        Baixar o ebook
      </a>
    </p>
    <p style="font-size:14px;color:#a38c7c;">Ou copie o link: ${downloadUrl}</p>
    <p style="margin-top:32px;font-size:14px;">Bons estudos,<br><strong>Pedro Lucas</strong></p>
  </div>
</body>
</html>`;
}

async function sendViaResend({ to, name, downloadUrl }) {
  const resend = new Resend(config.email.resendApiKey);
  return resend.emails.send({
    from: config.email.from,
    to,
    subject: `Seu acesso: ${config.product.name}`,
    html: buildHtml({ name, downloadUrl }),
  });
}

async function sendViaSmtp({ to, name, downloadUrl }) {
  const transport = nodemailer.createTransport({
    host: config.email.smtp.host,
    port: config.email.smtp.port,
    secure: config.email.smtp.port === 465,
    auth: {
      user: config.email.smtp.user,
      pass: config.email.smtp.pass,
    },
  });

  return transport.sendMail({
    from: config.email.from,
    to,
    subject: `Seu acesso: ${config.product.name}`,
    html: buildHtml({ name, downloadUrl }),
  });
}

export async function sendDeliveryEmail({ email, name }) {
  const downloadUrl = config.product.downloadUrl;
  if (!downloadUrl) {
    console.warn('[email] PRODUCT_DOWNLOAD_URL não definida');
    return { skipped: true };
  }

  if (config.email.provider === 'smtp' && config.email.smtp.host) {
    return sendViaSmtp({ to: email, name, downloadUrl });
  }

  if (config.email.resendApiKey) {
    return sendViaResend({ to: email, name, downloadUrl });
  }

  console.warn('[email] Nenhum provedor de email configurado');
  return { skipped: true };
}
