import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = path.join(__dirname, 'data');
const CONTACT_LOG_FILE = path.join(DATA_DIR, 'contact-submissions.jsonl');
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (!FRONTEND_ORIGINS.length || FRONTEND_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS blocked'));
    },
  })
);

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many requests. Try again later.' },
});

function sanitize(input = '') {
  return String(input).trim().replace(/\s+/g, ' ');
}

function validateContact(payload) {
  const name = sanitize(payload.name);
  const email = sanitize(payload.email);
  const countryCode = sanitize(payload.country_code);
  const telephone = sanitize(payload.telephone);
  const subject = sanitize(payload.subject);
  const message = sanitize(payload.message);
  const sourcePage = sanitize(payload.sourcePage || 'unknown');
  const sourceContext = sanitize(payload.sourceContext || 'contact_form');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!name || name.length < 2) return { ok: false, error: 'Name is required.' };
  if (!emailPattern.test(email)) return { ok: false, error: 'Valid email is required.' };
  if (!countryCode) return { ok: false, error: 'Country code is required.' };
  if (!telephone || telephone.length < 5) return { ok: false, error: 'Phone number is required.' };
  if (!subject) return { ok: false, error: 'Subject is required.' };
  if (!message || message.length < 10) return { ok: false, error: 'Message is too short.' };

  return {
    ok: true,
    data: {
      name,
      email,
      country_code: countryCode,
      telephone,
      subject,
      message,
      sourcePage,
      sourceContext,
    },
  };
}

async function appendContactSubmission(data, meta = {}) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const record = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    data,
    meta,
  };
  await fs.appendFile(CONTACT_LOG_FILE, `${JSON.stringify(record)}\n`, 'utf8');
  return record;
}

async function sendContactEmail(data) {
  const sendEmail = String(process.env.SEND_EMAIL || 'false').toLowerCase() === 'true';
  if (!sendEmail) return;

  const receiver = process.env.CONTACT_RECEIVER;
  if (!receiver) return;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `Portfolio Contact <${process.env.SMTP_USER}>`,
    to: receiver,
    subject: `[Portfolio] ${data.subject}`,
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.country_code} ${data.telephone}`,
      `Source: ${data.sourcePage} (${data.sourceContext})`,
      '',
      'Message:',
      data.message,
    ].join('\n'),
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'farukportfolio-backend', time: new Date().toISOString() });
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const parsed = validateContact(req.body || {});
    if (!parsed.ok) {
      return res.status(400).json(parsed);
    }

    const meta = {
      ip: req.ip,
      userAgent: req.get('user-agent') || '',
      referer: req.get('referer') || '',
    };

    await appendContactSubmission(parsed.data, meta);
    await sendContactEmail(parsed.data);

    return res.status(200).json({ ok: true, message: 'Message received successfully.' });
  } catch (error) {
    console.error('Contact submission error:', error);
    return res.status(500).json({ ok: false, error: 'Server error. Please try again.' });
  }
});

app.use((err, _req, res, _next) => {
  if (err?.message === 'CORS blocked') {
    return res.status(403).json({ ok: false, error: 'Origin not allowed.' });
  }
  return res.status(500).json({ ok: false, error: 'Unexpected server error.' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
