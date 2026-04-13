import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import Mailgun from 'mailgun.js';
import FormData from 'form-data';
import { initDb, insertContactSubmission } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
let isDatabaseReady = false;
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

// Required on Railway/other reverse-proxy platforms for correct client IP handling
app.set('trust proxy', 1);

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

async function sendContactEmail(data) {
  const sendEmail = String(process.env.SEND_EMAIL || 'false').toLowerCase() === 'true';
  if (!sendEmail) return;

  const apiKey = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  const receiver = process.env.CONTACT_RECEIVER;
  if (!apiKey || !domain || !receiver) {
    console.warn('Email not sent: MAILGUN_API_KEY, MAILGUN_DOMAIN, or CONTACT_RECEIVER not set.');
    return;
  }

  const mailgun = new Mailgun(FormData);
  const mg = mailgun.client({
    username: 'api',
    key: apiKey,
    // Use EU endpoint if your Mailgun account is in the EU region:
    // url: 'https://api.eu.mailgun.net',
  });

  const fromAddress = process.env.EMAIL_FROM || `Portfolio Contact <mailgun@${domain}>`;

  const result = await mg.messages.create(domain, {
    from: fromAddress,
    to: [receiver],
    subject: `[Portfolio] ${data.subject}`,
    text: [
      `Name:    ${data.name}`,
      `Email:   ${data.email}`,
      `Phone:   ${data.country_code} ${data.telephone}`,
      `Source:  ${data.sourcePage} (${data.sourceContext})`,
      '',
      'Message:',
      data.message,
    ].join('\n'),
  });

  console.log(`Email notification sent to ${receiver} (id: ${result.id})`);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'farukportfolio-backend',
    database: isDatabaseReady ? 'ready' : 'initializing',
    time: new Date().toISOString(),
  });
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const parsed = validateContact(req.body || {});
    if (!parsed.ok) {
      return res.status(400).json(parsed);
    }

    const meta = {
      ip: req.ip,
      userAgent: req.get('user-agent') || '',
      referer: req.get('referer') || '',
    };

    await insertContactSubmission(parsed.data, meta);
    console.log(`Contact submission saved for ${parsed.data.email} (${parsed.data.sourcePage})`);
    try {
      await sendContactEmail(parsed.data);
    } catch (emailError) {
      console.error('Email delivery failed (submission still saved):', emailError.message);
    }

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

async function initializeDatabaseWithRetry() {
  try {
    await initDb();
    isDatabaseReady = true;
    console.log('Database connection established.');
  } catch (err) {
    isDatabaseReady = false;
    console.error('Database init failed. Retrying in 10s:', err.message);
    setTimeout(initializeDatabaseWithRetry, 10000);
  }
}

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  initializeDatabaseWithRetry();
});
