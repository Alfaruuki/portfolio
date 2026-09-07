import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import {
  createClientFeedback,
  createWorkHistory,
  createProduct,
  createProject,
  createTestimonial,
  deleteClientFeedback,
  deleteWorkHistory,
  deleteProduct,
  deleteProject,
  deleteTestimonial,
  getAboutContent,
  getAllClientFeedback,
  getPropertyPortfolioData,
  savePropertyPortfolioData,
  getContactLeads,
  getAllWorkHistory,
  getAllProducts,
  getAllProjects,
  getAllTestimonials,
  getClientFeedbackById,
  getFeaturedProjects,
  getProductById,
  getProducts,
  getProjectById,
  getTestimonialById,
  getTestimonials,
  getWorkHistory,
  getWorkHistoryById,
  initDb,
  insertContactSubmission,
  updateAboutContent,
  updateProduct,
  updateProject,
  updateTestimonial,
  updateClientFeedback,
  updateWorkHistory,
} from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../public');

const app = express();
const PORT = Number(process.env.PORT || 4000);
let isDatabaseReady = false;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

function isAllowedOrigin(origin = '') {

  // Debug log for CORS troubleshooting
  console.log('[CORS DEBUG] Incoming origin:', origin);
  console.log('[CORS DEBUG] FRONTEND_ORIGINS:', FRONTEND_ORIGINS);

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

app.use(express.static(PUBLIC_DIR));

app.get(/^\/(?!api\/).*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }

  return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many requests. Try again later.' },
});

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many feedback submissions. Please try again later.' },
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

function requireAdminAuth(req, res, next) {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return res.status(503).json({ ok: false, error: 'Admin API key is not configured.' });
  }

  const incomingKey = req.get('x-admin-key') || '';
  if (incomingKey !== adminKey) {
    return res.status(401).json({ ok: false, error: 'Unauthorized.' });
  }

  return next();
}

function toTextArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sanitize(item)).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => sanitize(item))
      .filter(Boolean);
  }

  return [];
}

function toBoolean(value, fallback = false) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  return fallback;
}

function toInteger(value, fallback = 0) {
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function validateProjectPayload(payload = {}) {
  const project = {
    title: sanitize(payload.title),
    description: sanitize(payload.description),
    image_url: sanitize(payload.image_url),
    image_alt: sanitize(payload.image_alt),
    icon_class: sanitize(payload.icon_class),
    tags: toTextArray(payload.tags),
    project_url: sanitize(payload.project_url || '#') || '#',
    is_featured: toBoolean(payload.is_featured, true),
    sort_order: toInteger(payload.sort_order, 0),
  };

  if (!project.title) return { ok: false, error: 'Project title is required.' };
  if (!project.description) return { ok: false, error: 'Project description is required.' };
  if (!project.image_url) return { ok: false, error: 'Project image URL is required.' };
  if (!project.image_alt) project.image_alt = project.title;
  if (!project.icon_class) return { ok: false, error: 'Project icon class is required.' };

  return { ok: true, data: project };
}

function validateProductPayload(payload = {}) {
  const product = {
    title: sanitize(payload.title),
    description: sanitize(payload.description),
    image_url: sanitize(payload.image_url),
    image_alt: sanitize(payload.image_alt),
    icon_class: sanitize(payload.icon_class),
    tags: toTextArray(payload.tags),
    categories: toTextArray(payload.categories),
    badge_text: sanitize(payload.badge_text),
    sort_order: toInteger(payload.sort_order, 0),
    is_active: toBoolean(payload.is_active, true),
  };

  if (!product.title) return { ok: false, error: 'Product title is required.' };
  if (!product.description) return { ok: false, error: 'Product description is required.' };
  if (!product.image_url) return { ok: false, error: 'Product image URL is required.' };
  if (!product.image_alt) product.image_alt = product.title;
  if (!product.icon_class) return { ok: false, error: 'Product icon class is required.' };
  if (!product.badge_text) return { ok: false, error: 'Product badge text is required.' };

  return { ok: true, data: product };
}

function validateTestimonialPayload(payload = {}) {
  const testimonial = {
    quote: sanitize(payload.quote),
    name: sanitize(payload.name),
    role: sanitize(payload.role),
    avatar_url: sanitize(payload.avatar_url),
    avatar_alt: sanitize(payload.avatar_alt),
    sort_order: toInteger(payload.sort_order, 0),
    is_active: toBoolean(payload.is_active, true),
  };

  if (!testimonial.quote) return { ok: false, error: 'Testimonial quote is required.' };
  if (!testimonial.name) return { ok: false, error: 'Testimonial name is required.' };
  if (!testimonial.role) return { ok: false, error: 'Testimonial role is required.' };
  if (!testimonial.avatar_url) return { ok: false, error: 'Testimonial avatar URL is required.' };
  if (!testimonial.avatar_alt) testimonial.avatar_alt = testimonial.name;

  return { ok: true, data: testimonial };
}

function validateAboutPayload(payload = {}) {
  const about = {
    headline: sanitize(payload.headline || 'About') || 'About',
    paragraphs: toTextArray(payload.paragraphs),
    profile_image_url: sanitize(payload.profile_image_url),
    profile_image_alt: sanitize(payload.profile_image_alt),
  };

  if (!about.paragraphs.length) return { ok: false, error: 'About paragraphs are required.' };
  if (!about.profile_image_url) return { ok: false, error: 'About profile image URL is required.' };
  if (!about.profile_image_alt) about.profile_image_alt = 'Profile image';

  return { ok: true, data: about };
}

function validateWorkHistoryPayload(payload = {}) {
  const entry = {
    company: sanitize(payload.company),
    date_range: sanitize(payload.date_range),
    position: sanitize(payload.position),
    highlights: toTextArray(payload.highlights),
    sort_order: toInteger(payload.sort_order, 0),
    is_active: toBoolean(payload.is_active, true),
  };

  if (!entry.company) return { ok: false, error: 'Company is required.' };
  if (!entry.date_range) return { ok: false, error: 'Date range is required.' };
  if (!entry.position) return { ok: false, error: 'Position is required.' };
  if (!entry.highlights.length) return { ok: false, error: 'At least one work highlight is required.' };

  return { ok: true, data: entry };
}

function validateClientFeedbackPayload(payload = {}) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const rating = toInteger(payload.rating, 0);

  const feedback = {
    client_name: sanitize(payload.client_name),
    client_email: sanitize(payload.client_email),
    company: sanitize(payload.company),
    project_name: sanitize(payload.project_name),
    client_photo_url: sanitize(payload.client_photo_url),
    client_photo_alt: sanitize(payload.client_photo_alt),
    rating,
    feedback_text: sanitize(payload.feedback_text),
    recommend: toBoolean(payload.recommend, true),
    allow_public: toBoolean(payload.allow_public, false),
  };

  if (!feedback.client_name) return { ok: false, error: 'Client name is required.' };
  if (!emailPattern.test(feedback.client_email)) return { ok: false, error: 'Valid client email is required.' };
  if (feedback.rating < 1 || feedback.rating > 5) return { ok: false, error: 'Rating must be between 1 and 5.' };
  if (!feedback.feedback_text || feedback.feedback_text.length < 12) {
    return { ok: false, error: 'Feedback text is too short.' };
  }

  if (!feedback.client_photo_alt && feedback.client_photo_url) {
    feedback.client_photo_alt = `${feedback.client_name} profile photo`;
  }

  return { ok: true, data: feedback };
}

function validateClientFeedbackAdminUpdate(payload = {}) {
  const status = sanitize(payload.status || 'new').toLowerCase();
  const validStatuses = new Set(['new', 'reviewed', 'archived']);
  if (!validStatuses.has(status)) {
    return { ok: false, error: 'Invalid feedback status.' };
  }

  return {
    ok: true,
    data: {
      status,
      allow_public: toBoolean(payload.allow_public, false),
    },
  };
}

function validateFeedbackRequestPayload(payload = {}) {
  const emails = Array.isArray(payload.emails)
    ? payload.emails.map((email) => sanitize(email).toLowerCase()).filter(Boolean)
    : [];

  const uniqueEmails = Array.from(new Set(emails));
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!uniqueEmails.length) return { ok: false, error: 'At least one recipient email is required.' };
  if (uniqueEmails.length > 100) return { ok: false, error: 'Too many recipients. Send to 100 or fewer per request.' };
  if (uniqueEmails.some((email) => !emailPattern.test(email))) {
    return { ok: false, error: 'One or more recipient emails are invalid.' };
  }

  const subject = sanitize(payload.subject || 'Quick feedback request');
  const message = String(payload.message || '').trim();
  const feedbackLink = sanitize(payload.feedback_link || payload.feedbackLink);

  if (!subject) return { ok: false, error: 'Email subject is required.' };
  if (!message) return { ok: false, error: 'Email message is required.' };
  if (!feedbackLink) return { ok: false, error: 'Feedback link is required.' };

  return {
    ok: true,
    data: {
      emails: uniqueEmails,
      subject,
      message,
      feedbackLink,
    },
  };
}

function renderFeedbackRequestMessage(template, data) {
  return String(template)
    .replace(/\{\{\s*name\s*\}\}/gi, data.name || 'there')
    .replace(/\{\{\s*feedback_link\s*\}\}/gi, data.feedbackLink)
    .replace(/\{\{\s*email\s*\}\}/gi, data.email);
}

function escapeForHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderFeedbackRequestEmailHtml(textMessage, feedbackLink) {
  const safeText = escapeForHtml(textMessage).replace(/\n/g, '<br>');
  const safeLink = escapeForHtml(feedbackLink);

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#eef2ff;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2ff;padding:22px 10px;">
          <tr>
            <td align="center">
              <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dbeafe;">
                <tr>
                  <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed,#0ea5e9);padding:24px 28px;color:#ffffff;">
                    <h1 style="margin:0;font-size:24px;line-height:1.25;">Quick feedback request</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px 10px;font-size:16px;line-height:1.7;color:#1e293b;">
                    ${safeText}
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 28px 16px;">
                    <a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#ffffff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:10px;">Open Feedback Form</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 28px 26px;color:#64748b;font-size:13px;line-height:1.6;">
                    If the button does not work, copy and paste this link into your browser:<br>
                    <a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="color:#4f46e5;word-break:break-all;">${safeLink}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

async function sendFeedbackRequestEmails(payload) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured.');
  }

  const resend = new Resend(apiKey);
  const fromAddress = process.env.EMAIL_FROM || 'Portfolio <onboarding@resend.dev>';

  let sentCount = 0;
  const failed = [];

  for (const recipient of payload.recipients) {
    const textMessage = renderFeedbackRequestMessage(payload.message, {
      name: recipient.name,
      email: recipient.email,
      feedbackLink: payload.feedbackLink,
    });
    const htmlMessage = renderFeedbackRequestEmailHtml(textMessage, payload.feedbackLink);
    const plainTextMessage = `${textMessage}\n\nOpen feedback form: ${payload.feedbackLink}`;

    try {
      const { error } = await resend.emails.send({
        from: fromAddress,
        to: recipient.email,
        subject: payload.subject,
        html: htmlMessage,
        text: plainTextMessage,
      });

      if (error) {
        failed.push({ email: recipient.email, error: error.message || 'Send failed.' });
      } else {
        sentCount += 1;
      }
    } catch (error) {
      failed.push({ email: recipient.email, error: error.message || 'Send failed.' });
    }
  }

  return { sentCount, failed };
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

async function uploadImageBuffer(fileBuffer, mimetype, folder = 'portfolio') {
  const hasCloudinary =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  const dataUri = `data:${mimetype};base64,${fileBuffer.toString('base64')}`;

  if (!hasCloudinary) {
    console.warn('Cloudinary not configured. Falling back to data URI image storage.');
    return dataUri;
  }

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: process.env.CLOUDINARY_FOLDER || folder,
    resource_type: 'image',
  });

  return result.secure_url;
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

app.get('/api/about', async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const about = await getAboutContent();
    const workHistory = await getWorkHistory();
    return res.status(200).json({ ok: true, about, workHistory });
  } catch (error) {
    console.error('About fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load about page content.' });
  }
});

app.post('/api/client-feedback', feedbackLimiter, async (req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const parsed = validateClientFeedbackPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const feedback = await createClientFeedback(parsed.data);
    return res.status(201).json({ ok: true, feedback });
  } catch (error) {
    console.error('Client feedback submit error:', error);
    return res.status(500).json({ ok: false, error: 'Could not submit feedback.' });
  }
});

app.post('/api/client-feedback/upload-photo', feedbackLimiter, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'Photo file is required.' });
    }

    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ ok: false, error: 'Only image files are allowed.' });
    }

    const imageUrl = await uploadImageBuffer(req.file.buffer, req.file.mimetype, 'portfolio/client-feedback');
    return res.status(200).json({ ok: true, imageUrl });
  } catch (error) {
    console.error('Client feedback photo upload error:', error);
    return res.status(500).json({ ok: false, error: error.message || 'Photo upload failed.' });
  }
});

app.get('/api/admin/contact-leads', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const leads = await getContactLeads();
    return res.status(200).json({ ok: true, leads });
  } catch (error) {
    console.error('Admin contact leads fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load contact leads.' });
  }
});

app.post('/api/admin/client-feedback/request-email', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateFeedbackRequestPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const leads = await getContactLeads();
    const leadByEmail = new Map(leads.map((lead) => [String(lead.email).toLowerCase(), lead]));
    const recipients = parsed.data.emails.map((email) => {
      const lead = leadByEmail.get(email);
      return {
        email,
        name: sanitize(lead?.name || ''),
      };
    });

    const result = await sendFeedbackRequestEmails({
      recipients,
      subject: parsed.data.subject,
      message: parsed.data.message,
      feedbackLink: parsed.data.feedbackLink,
    });

    return res.status(200).json({ ok: true, ...result });
  } catch (error) {
    console.error('Admin feedback request email error:', error);
    return res.status(500).json({ ok: false, error: error.message || 'Could not send feedback request emails.' });
  }
});

app.get('/api/admin/projects', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const projects = await getAllProjects();
    return res.status(200).json({ ok: true, projects });
  } catch (error) {
    console.error('Admin projects fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load projects.' });
  }
});

app.post('/api/admin/projects', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateProjectPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const project = await createProject(parsed.data);
    return res.status(201).json({ ok: true, project });
  } catch (error) {
    console.error('Admin create project error:', error);
    return res.status(500).json({ ok: false, error: 'Could not create project.' });
  }
});

app.put('/api/admin/projects/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await getProjectById(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Project not found.' });

    const merged = { ...existing, ...(req.body || {}) };
    const parsed = validateProjectPayload(merged);
    if (!parsed.ok) return res.status(400).json(parsed);

    const project = await updateProject(req.params.id, parsed.data);
    return res.status(200).json({ ok: true, project });
  } catch (error) {
    console.error('Admin update project error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update project.' });
  }
});

app.delete('/api/admin/projects/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await deleteProject(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Project not found.' });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin delete project error:', error);
    return res.status(500).json({ ok: false, error: 'Could not delete project.' });
  }
});

app.get('/api/admin/products', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const products = await getAllProducts();
    return res.status(200).json({ ok: true, products });
  } catch (error) {
    console.error('Admin products fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load products.' });
  }
});

app.post('/api/admin/products', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateProductPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const product = await createProduct(parsed.data);
    return res.status(201).json({ ok: true, product });
  } catch (error) {
    console.error('Admin create product error:', error);
    return res.status(500).json({ ok: false, error: 'Could not create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await getProductById(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Product not found.' });

    const merged = { ...existing, ...(req.body || {}) };
    const parsed = validateProductPayload(merged);
    if (!parsed.ok) return res.status(400).json(parsed);

    const product = await updateProduct(req.params.id, parsed.data);
    return res.status(200).json({ ok: true, product });
  } catch (error) {
    console.error('Admin update product error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Product not found.' });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin delete product error:', error);
    return res.status(500).json({ ok: false, error: 'Could not delete product.' });
  }
});

app.get('/api/admin/testimonials', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const testimonials = await getAllTestimonials();
    return res.status(200).json({ ok: true, testimonials });
  } catch (error) {
    console.error('Admin testimonials fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load testimonials.' });
  }
});

app.post('/api/admin/testimonials', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateTestimonialPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const testimonial = await createTestimonial(parsed.data);
    return res.status(201).json({ ok: true, testimonial });
  } catch (error) {
    console.error('Admin create testimonial error:', error);
    return res.status(500).json({ ok: false, error: 'Could not create testimonial.' });
  }
});

app.put('/api/admin/testimonials/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await getTestimonialById(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Testimonial not found.' });

    const merged = { ...existing, ...(req.body || {}) };
    const parsed = validateTestimonialPayload(merged);
    if (!parsed.ok) return res.status(400).json(parsed);

    const testimonial = await updateTestimonial(req.params.id, parsed.data);
    return res.status(200).json({ ok: true, testimonial });
  } catch (error) {
    console.error('Admin update testimonial error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update testimonial.' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await deleteTestimonial(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Testimonial not found.' });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin delete testimonial error:', error);
    return res.status(500).json({ ok: false, error: 'Could not delete testimonial.' });
  }
});

app.get('/api/admin/about', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const about = await getAboutContent();
    const workHistory = await getAllWorkHistory();
    return res.status(200).json({ ok: true, about, workHistory });
  } catch (error) {
    console.error('Admin about fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load about content.' });
  }
});

app.put('/api/admin/about', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateAboutPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const about = await updateAboutContent(parsed.data);
    return res.status(200).json({ ok: true, about });
  } catch (error) {
    console.error('Admin update about error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update about content.' });
  }
});

app.get('/api/admin/work-history', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const workHistory = await getAllWorkHistory();
    return res.status(200).json({ ok: true, workHistory });
  } catch (error) {
    console.error('Admin work history fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load work history.' });
  }
});

app.post('/api/admin/work-history', requireAdminAuth, async (req, res) => {
  try {
    const parsed = validateWorkHistoryPayload(req.body || {});
    if (!parsed.ok) return res.status(400).json(parsed);

    const workHistoryEntry = await createWorkHistory(parsed.data);
    return res.status(201).json({ ok: true, workHistoryEntry });
  } catch (error) {
    console.error('Admin create work history error:', error);
    return res.status(500).json({ ok: false, error: 'Could not create work history entry.' });
  }
});

app.put('/api/admin/work-history/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await getWorkHistoryById(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Work history entry not found.' });

    const merged = { ...existing, ...(req.body || {}) };
    const parsed = validateWorkHistoryPayload(merged);
    if (!parsed.ok) return res.status(400).json(parsed);

    const workHistoryEntry = await updateWorkHistory(req.params.id, parsed.data);
    return res.status(200).json({ ok: true, workHistoryEntry });
  } catch (error) {
    console.error('Admin update work history error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update work history entry.' });
  }
});

app.delete('/api/admin/work-history/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await deleteWorkHistory(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Work history entry not found.' });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin delete work history error:', error);
    return res.status(500).json({ ok: false, error: 'Could not delete work history entry.' });
  }
});

app.get('/api/admin/client-feedback', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const feedback = await getAllClientFeedback();
    return res.status(200).json({ ok: true, feedback });
  } catch (error) {
    console.error('Admin feedback fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load client feedback.' });
  }
});

app.put('/api/admin/client-feedback/:id', requireAdminAuth, async (req, res) => {
  try {
    const existing = await getClientFeedbackById(req.params.id);
    if (!existing) return res.status(404).json({ ok: false, error: 'Client feedback not found.' });

    const merged = { ...existing, ...(req.body || {}) };
    const parsed = validateClientFeedbackAdminUpdate(merged);
    if (!parsed.ok) return res.status(400).json(parsed);

    const feedback = await updateClientFeedback(req.params.id, parsed.data);
    return res.status(200).json({ ok: true, feedback });
  } catch (error) {
    console.error('Admin feedback update error:', error);
    return res.status(500).json({ ok: false, error: 'Could not update client feedback.' });
  }
});

app.delete('/api/admin/client-feedback/:id', requireAdminAuth, async (req, res) => {
  try {
    const deleted = await deleteClientFeedback(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Client feedback not found.' });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin feedback delete error:', error);
    return res.status(500).json({ ok: false, error: 'Could not delete client feedback.' });
  }
});

app.post('/api/admin/upload-image', requireAdminAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'Image file is required.' });
    }

    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ ok: false, error: 'Only image files are allowed.' });
    }

    const folder = sanitize(req.body?.folder || 'portfolio');
    const imageUrl = await uploadImageBuffer(req.file.buffer, req.file.mimetype, folder);
    return res.status(200).json({ ok: true, imageUrl });
  } catch (error) {
    console.error('Admin image upload error:', error);
    return res.status(500).json({ ok: false, error: error.message || 'Image upload failed.' });
  }
});

app.get('/api/admin/property-portfolio', requireAdminAuth, async (_req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const data = await getPropertyPortfolioData();
    return res.status(200).json({ ok: true, data });
  } catch (error) {
    console.error('Admin property portfolio fetch error:', error);
    return res.status(500).json({ ok: false, error: 'Could not load property portfolio.' });
  }
});

app.put('/api/admin/property-portfolio', requireAdminAuth, async (req, res) => {
  try {
    if (!isDatabaseReady) {
      return res.status(503).json({ ok: false, error: 'Service is warming up. Please retry in a few seconds.' });
    }

    const body = req.body?.data || req.body;
    if (!body || typeof body !== 'object' || !Array.isArray(body.properties)) {
      return res.status(400).json({ ok: false, error: 'Invalid property portfolio payload.' });
    }

    const data = await savePropertyPortfolioData({
      properties: Array.isArray(body.properties) ? body.properties : [],
      units: Array.isArray(body.units) ? body.units : [],
      tenants: Array.isArray(body.tenants) ? body.tenants : [],
      activity: Array.isArray(body.activity) ? body.activity : [],
    });
    return res.status(200).json({ ok: true, data });
  } catch (error) {
    console.error('Admin property portfolio save error:', error);
    return res.status(500).json({ ok: false, error: 'Could not save property portfolio.' });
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

// Fallback to index.html for all non-API requests
app.get('*', (req, res) => {
  res.sendFile(path.resolve(PUBLIC_DIR, 'index.html'));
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
