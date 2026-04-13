import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { Resend } from 'resend';
import { getFeaturedProjects, getProducts, getTestimonials, initDb, insertContactSubmission } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
let isDatabaseReady = false;
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

function isAllowedOrigin(origin = '') {
  if (!origin) return true;

  if (FRONTEND_ORIGINS.includes(origin)) {
    return true;
  }

  try {
    const { hostname, protocol } = new URL(origin);
    if (protocol !== 'https:' && protocol !== 'http:') return false;

    // Production domains
    if (hostname === 'alfaruuki.com' || hostname === 'www.alfaruuki.com') {
      return true;
    }

    // Vercel preview deployments
    if (hostname.endsWith('.vercel.app')) {
      return true;
    }

    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

// Required on Railway/other reverse-proxy platforms for correct client IP handling
app.set('trust proxy', 1);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      console.warn('CORS blocked origin:', origin);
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

  const apiKey = process.env.RESEND_API_KEY;
  const receiver = process.env.CONTACT_RECEIVER;
  if (!apiKey || !receiver) {
    console.warn('Email not sent: RESEND_API_KEY or CONTACT_RECEIVER not set.');
    return;
  }

  const resend = new Resend(apiKey);
  const fromAddress = process.env.EMAIL_FROM || 'Portfolio Contact <onboarding@resend.dev>';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #1f2937; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .field { margin-bottom: 20px; }
          .label { font-weight: 600; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
          .value { color: #1f2937; margin-top: 4px; font-size: 16px; }
          .message-box { background: white; padding: 15px; border-left: 4px solid #7c3aed; margin-top: 10px; border-radius: 4px; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
          .divider { height: 1px; background: #e5e7eb; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✨ New Message</h1>
          </div>
          <div class="content">
            <div class="field">
              <div class="label">From</div>
              <div class="value">${sanitize(data.name)}</div>
            </div>
            <div class="field">
              <div class="label">Email</div>
              <div class="value"><a href="mailto:${sanitize(data.email)}" style="color: #7c3aed; text-decoration: none;">${sanitize(data.email)}</a></div>
            </div>
            <div class="field">
              <div class="label">Phone</div>
              <div class="value">${sanitize(data.country_code)} ${sanitize(data.telephone)}</div>
            </div>
            <div class="divider"></div>
            <div class="field">
              <div class="label">Subject</div>
              <div class="value">${sanitize(data.subject)}</div>
            </div>
            <div class="field">
              <div class="label">Message</div>
              <div class="message-box">${data.message.replace(/\n/g, '<br>')}</div>
            </div>
            <div class="footer">
              <p>This message was sent from your portfolio contact form</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: receiver,
    subject: data.subject,
    html: htmlContent,
    reply_to: data.email, // Allow replies to go back to the sender
    headers: {
      'X-Priority': '3',
      'Importance': 'normal',
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log(`Email notification sent to ${receiver}`);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'farukportfolio-backend',
    database: isDatabaseReady ? 'ready' : 'initializing',
    time: new Date().toISOString(),
  });
});

app.get('/api/projects', async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const projects = await getFeaturedProjects();
    return res.status(200).json({ ok: true, projects });
  } catch (error) {
    console.error('Projects fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load projects.' });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const products = await getProducts();
    return res.status(200).json({ ok: true, products });
  } catch (error) {
    console.error('Products fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load products.' });
  }
});

app.get('/api/testimonials', async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const testimonials = await getTestimonials();
    return res.status(200).json({ ok: true, testimonials });
  } catch (error) {
    console.error('Testimonials fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load testimonials.' });
  }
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
