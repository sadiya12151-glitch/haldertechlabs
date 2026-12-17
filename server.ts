import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STUDIO_GMAIL = 'helloitshaldertechlabs@gmail.com';
const PORT = Number(process.env.PORT) || 3000;
const APPS_DATA_FILE = path.resolve(__dirname, 'data', 'studio-apps.json');

interface StudioAppRecord {
  id: string;
  name: string;
  url: string;
  category: 'website' | 'app';
  description: string;
  createdAt: string;
}

function readStoredApps(): StudioAppRecord[] {
  try {
    if (!fs.existsSync(APPS_DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(APPS_DATA_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudioAppRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.url === 'string' &&
        (item.category === 'website' || item.category === 'app') &&
        typeof item.description === 'string'
    );
  } catch {
    return [];
  }
}

function writeStoredApps(items: StudioAppRecord[]): void {
  const dir = path.dirname(APPS_DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tempFile = `${APPS_DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(items, null, 2), 'utf8');
  fs.renameSync(tempFile, APPS_DATA_FILE);
}

interface ContactPayload {
  fileName?: unknown;
  mimeType?: unknown;
  fileBase64?: unknown;
  roleTitle?: unknown;
}

const MAX_CV_BYTES = 8 * 1024 * 1024;
const ALLOWED_CV_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']);
const EXTENSION_MIME_MAP: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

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
  app.use('/api/apps', express.json({ limit: '16kb' }));
  app.use('/api/contact', express.json({ limit: '12mb' }));

  app.get('/api/apps', (_req: Request, res: Response) => {
    const items = readStoredApps();
    res.status(200).json({ ok: true, items });
  });

  app.post('/api/apps', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      name?: unknown;
      url?: unknown;
      category?: unknown;
      description?: unknown;
    };

    const name = typeof body.name === 'string' ? sanitizeHeaderValue(body.name) : '';
    const urlRaw = typeof body.url === 'string' ? sanitizeHeaderValue(body.url) : '';
    const category = body.category === 'app' ? 'app' : 'website';
    const description =
      typeof body.description === 'string' ? sanitizeHeaderValue(body.description) : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ ok: false, error: 'Name must be between 2 and 80 characters.' });
      return;
    }

    if (!urlRaw || urlRaw.length > 400 || !isValidHttpUrl(urlRaw)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid http:// or https:// URL.' });
      return;
    }

    if (description.length > 220) {
      res.status(400).json({ ok: false, error: 'Description must be 220 characters or fewer.' });
      return;
    }

    const existing = readStoredApps();
    if (existing.length >= 40) {
      res.status(400).json({ ok: false, error: 'Maximum studio link capacity reached.' });
      return;
    }

    const newItem: StudioAppRecord = {
      id: crypto.randomUUID(),
      name,
      url: urlRaw,
      category,
      description,
      createdAt: new Date().toISOString(),
    };

    writeStoredApps([...existing, newItem]);
    res.status(201).json({ ok: true, item: newItem });
  });

  app.delete('/api/apps/:id', (req: Request, res: Response) => {
    const rawId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!rawId || rawId.length > 80) {
      res.status(400).json({ ok: false, error: 'Invalid item id.' });
      return;
    }
    const existing = readStoredApps();
    const next = existing.filter((item) => item.id !== rawId);
    if (next.length === existing.length) {
      res.status(404).json({ ok: false, error: 'Item not found.' });
      return;
    }
    writeStoredApps(next);
    res.status(200).json({ ok: true });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = (req.body || {}) as ContactPayload;

    const rawFileName = typeof body.fileName === 'string' ? sanitizeHeaderValue(body.fileName) : '';
    const safeFileName = path.basename(rawFileName).replace(/[^a-zA-Z0-9._\-\s()]/g, '_').trim();
    const ext = path.extname(safeFileName).toLowerCase();
    const rawBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64.trim() : '';
    const roleTitle = typeof body.roleTitle === 'string' ? sanitizeHeaderValue(body.roleTitle).slice(0, 120) : '';

    if (!safeFileName || !ALLOWED_CV_EXTENSIONS.has(ext)) {
      res.status(400).json({ ok: false, error: 'Please upload a PDF, DOC, DOCX, PNG, or JPG CV file.' });
      return;
    }

    if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
      res.status(400).json({ ok: false, error: 'Invalid CV file encoding.' });
      return;
    }

    const fileBuffer = Buffer.from(rawBase64, 'base64');
    if (fileBuffer.length === 0 || fileBuffer.length > MAX_CV_BYTES) {
      res.status(400).json({ ok: false, error: 'CV file must be between 1 byte and 8 MB.' });
      return;
    }

    const requestedMime = typeof body.mimeType === 'string' ? sanitizeHeaderValue(body.mimeType) : '';
    const contentType = EXTENSION_MIME_MAP[ext] || requestedMime || 'application/octet-stream';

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

      const fileSizeKb = (fileBuffer.length / 1024).toFixed(1);
      const subject = roleTitle
        ? `Krelqon CV Submission (${roleTitle}) — ${safeFileName}`
        : `Krelqon CV Submission — ${safeFileName}`;

      const plainText = [
        'New CV Submitted via Krelqon Website',
        '----------------------------------------',
        `File Name: ${safeFileName}`,
        `File Size: ${fileSizeKb} KB`,
        roleTitle ? `Selected Role: ${roleTitle}` : null,
        `Submitted At: ${new Date().toISOString()}`,
      ]
        .filter(Boolean)
        .join('\n');

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #111827; line-height: 1.6;">
          <h2 style="color: #9303C5; margin-bottom: 16px;">New CV Submission — Krelqon</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">CV File</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(safeFileName)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">File Size</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(fileSizeKb)} KB</td></tr>
            ${roleTitle ? `<tr><td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">Selected Role</td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(roleTitle)}</td></tr>` : ''}
          </table>
          <p style="font-size: 13px; color: #4B5563;">The uploaded CV is attached to this email.</p>
        </div>
      `;

      await transporter.sendMail({
        from: `"Krelqon Website" <${gmailUser}>`,
        to: STUDIO_GMAIL,
        subject,
        text: plainText,
        html: htmlBody,
        attachments: [
          {
            filename: safeFileName,
            content: fileBuffer,
            contentType,
          },
        ],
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
    console.log(`Krelqon server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
