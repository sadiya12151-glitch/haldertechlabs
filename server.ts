import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STUDIO_GMAIL = 'helloitshaldertechlabs@gmail.com';
const PORT = Number(process.env.PORT) || 3000;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  topicLabel?: unknown;
  detailLabel?: unknown;
  portfolioUrl?: unknown;
  message?: unknown;
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = (req.body || {}) as ContactPayload;

    const name = typeof body.name === 'string' ? sanitizeHeaderValue(body.name) : '';
    const email = typeof body.email === 'string' ? sanitizeHeaderValue(body.email) : '';
    const phone = typeof body.phone === 'string' ? sanitizeHeaderValue(body.phone) : '';
    const topicLabel =
      typeof body.topicLabel === 'string' ? sanitizeHeaderValue(body.topicLabel) : 'General Inquiry';
    const detailLabel =
      typeof body.detailLabel === 'string' ? sanitizeHeaderValue(body.detailLabel) : '';
    const portfolioRaw =
      typeof body.portfolioUrl === 'string' ? sanitizeHeaderValue(body.portfolioUrl) : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ ok: false, error: 'Invalid name length.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
      res.status(400).json({ ok: false, error: 'Invalid email address.' });
      return;
    }

    if (phone.length < 7 || phone.length > 40) {
      res.status(400).json({ ok: false, error: 'Invalid phone number.' });
      return;
    }

    if (portfolioRaw && (!isValidHttpUrl(portfolioRaw) || portfolioRaw.length > 300)) {
      res.status(400).json({ ok: false, error: 'Invalid portfolio URL.' });
      return;
    }

    if (message.length < 10 || message.length > 4000) {
      res.status(400).json({ ok: false, error: 'Invalid message length.' });
      return;
    }

    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();
    const gmailUser = process.env.GMAIL_USER?.trim() || STUDIO_GMAIL;

    if (!gmailAppPassword) {
      res.status(200).json({
        ok: false,
        fallbackRequired: true,
        recipient: STUDIO_GMAIL,
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
      });

      const subject = `HalderTechLabs Inquiry: ${topicLabel} — ${name}`;
      const plainText = [
        'New Inquiry via HalderTechLabs Website',
        '----------------------------------------',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone / WhatsApp: ${phone}`,
        `Inquiry Type: ${topicLabel}`,
        detailLabel ? `Details: ${detailLabel}` : null,
        portfolioRaw ? `Portfolio / Link: ${portfolioRaw}` : null,
        '',
        'Message:',
        message,
      ]
        .filter(Boolean)
        .join('\n');

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #111827; line-height: 1.6;">
          <h2 style="color: #6D28D9; margin-bottom: 16px;">New Inquiry — HalderTechLabs</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Name</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Email</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(email)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Phone / WhatsApp</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(phone)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Inquiry Type</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(topicLabel)}</td></tr>
            ${detailLabel ? `<tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Details</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(detailLabel)}</td></tr>` : ''}
            ${portfolioRaw ? `<tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Portfolio</td><td style="padding: 8px; border: 1px solid #E5E7EB;"><a href="${escapeHtml(portfolioRaw)}">${escapeHtml(portfolioRaw)}</a></td></tr>` : ''}
          </table>
          <div style="padding: 14px; background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
      `;

      await transporter.sendMail({
        from: `"HalderTechLabs Website" <${gmailUser}>`,
        to: STUDIO_GMAIL,
        replyTo: email,
        subject,
        text: plainText,
        html: htmlBody,
      });

      res.status(200).json({
        ok: true,
        method: 'smtp',
        recipient: STUDIO_GMAIL,
      });
    } catch {
      res.status(200).json({
        ok: false,
        fallbackRequired: true,
        recipient: STUDIO_GMAIL,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HalderTechLabs server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
