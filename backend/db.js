import pg from 'pg';
import dotenv from 'dotenv';
import { randomUUID } from 'node:crypto';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('railway') ? { rejectUnauthorized: false } : false,
});

const defaultFeaturedProjects = [
  {
    title: 'Sales Analytics Dashboard',
    description: 'Interactive Power BI dashboard providing real-time sales insights and performance metrics for data-driven decision making.',
    image_url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
    image_alt: 'Sales Analytics Dashboard',
    icon_class: 'fas fa-chart-line',
    tags: ['Power BI', 'SQL', 'Data Analytics'],
    project_url: '#',
    sort_order: 1,
  },
  {
    title: 'Mobile Expense Tracker',
    description: 'Full-stack mobile application for tracking expenses with real-time sync, budget planning, and insightful analytics.',
    image_url: 'https://images.unsplash.com/photo-1512941691920-25bda36fda6d?w=600&h=400&fit=crop',
    image_alt: 'Mobile Expense Tracker',
    icon_class: 'fas fa-mobile-alt',
    tags: ['React Native', 'Firebase', 'Mobile App'],
    project_url: '#',
    sort_order: 2,
  },
  {
    title: 'E-Commerce Platform',
    description: 'Scalable e-commerce solution featuring product management, payment integration, and advanced search capabilities.',
    image_url: 'https://images.unsplash.com/photo-1600298881974-6be191ceeda1?w=600&h=400&fit=crop',
    image_alt: 'E-Commerce Platform',
    icon_class: 'fas fa-shopping-cart',
    tags: ['React', 'PostgreSQL', 'Stripe'],
    project_url: '#',
    sort_order: 3,
  },
  {
    title: 'Customer Segmentation AI',
    description: 'Machine learning model for customer segmentation enabling personalized marketing and targeted campaigns.',
    image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&h=400&fit=crop',
    image_alt: 'Customer Segmentation',
    icon_class: 'fas fa-database',
    tags: ['Python', 'scikit-learn', 'ML'],
    project_url: '#',
    sort_order: 4,
  },
  {
    title: 'Developer Portfolio',
    description: 'Modern, interactive portfolio website with smooth animations and engaging user interactions built with latest web technologies.',
    image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=400&fit=crop',
    image_alt: 'Developer Portfolio',
    icon_class: 'fas fa-code',
    tags: ['React', 'Tailwind CSS', 'GSAP'],
    project_url: '#',
    sort_order: 5,
  },
  {
    title: 'SaaS Analytics Platform',
    description: 'Comprehensive analytics platform for SaaS companies with custom dashboards, reporting, and data visualization.',
    image_url: 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=600&h=400&fit=crop',
    image_alt: 'SaaS Analytics',
    icon_class: 'fas fa-chart-bar',
    tags: ['Next.js', 'MongoDB', 'Chart.js'],
    project_url: '#',
    sort_order: 6,
  },
];

const defaultProducts = [
  {
    title: 'SmartLearn LMS',
    description: 'AI-powered learning platform for schools and tutors with assessments, student analytics, and course subscriptions.',
    image_url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop',
    image_alt: 'SmartLearn LMS',
    icon_class: 'fas fa-graduation-cap',
    tags: ['LMS', 'FastAPI', 'PostgreSQL'],
    categories: ['education'],
    badge_text: 'Subscription + Institution Licensing',
    sort_order: 1,
  },
  {
    title: 'AutoPilot CRM Assistant',
    description: 'An AI-powered workflow product that captures leads, sends follow-ups, summarizes conversations, and keeps sales teams organized without manual admin work.',
    image_url: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&h=400&fit=crop',
    image_alt: 'AutoPilot CRM Assistant',
    icon_class: 'fas fa-robot',
    tags: ['OpenAI', 'React', 'Automation'],
    categories: ['productivity', 'ecommerce'],
    badge_text: 'SaaS Subscription + Usage Tiering',
    sort_order: 2,
  },
  {
    title: 'InsightFlow Analytics',
    description: 'Business intelligence suite for founders with KPI dashboards, cohort analysis, and board-ready reports.',
    image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
    image_alt: 'InsightFlow Analytics',
    icon_class: 'fas fa-chart-pie',
    tags: ['Power BI', 'SQL', 'Forecasting'],
    categories: ['research', 'productivity'],
    badge_text: 'Monthly Subscription + Team Seats',
    sort_order: 3,
  },
  {
    title: 'StockSense Inventory',
    description: 'Inventory and order management platform with smart reorder predictions and supplier performance insights.',
    image_url: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?w=600&h=400&fit=crop',
    image_alt: 'StockSense Inventory',
    icon_class: 'fas fa-boxes-stacked',
    tags: ['Node.js', 'Supabase', 'Operations'],
    categories: ['ecommerce'],
    badge_text: 'Per Store Subscription + Add-ons',
    sort_order: 4,
  },
  {
    title: 'FitTrack Coach',
    description: 'Personalized fitness and habit coaching app with AI plans, progress tracking, and premium wellness bundles.',
    image_url: 'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?w=600&h=400&fit=crop',
    image_alt: 'FitTrack Coach',
    icon_class: 'fas fa-heartbeat',
    tags: ['Mobile App', 'AI Coach', 'Wellness'],
    categories: ['lifestyle'],
    badge_text: 'Freemium + Premium Plan',
    sort_order: 5,
  },
  {
    title: 'Research Copilot Pro',
    description: 'Tool for researchers and analysts to summarize papers, compare studies, and generate insight briefs faster.',
    image_url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop',
    image_alt: 'Research Copilot Pro',
    icon_class: 'fas fa-microscope',
    tags: ['NLP', 'Knowledge Base', 'Reports'],
    categories: ['research', 'education'],
    badge_text: 'Pro Subscription + API Credits',
    sort_order: 6,
  },
  {
    title: 'ExamPrep AI',
    description: 'Adaptive exam prep platform that generates personalized quizzes, explains weak areas, and tracks student progress over time.',
    image_url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop',
    image_alt: 'ExamPrep AI',
    icon_class: 'fas fa-book-open',
    tags: ['EdTech', 'AI Tutor', 'Assessment'],
    categories: ['education'],
    badge_text: 'Freemium + School Licensing',
    sort_order: 7,
  },
  {
    title: 'Creator Storefront Kit',
    description: 'No-code storefront builder for creators to sell digital products, courses, and subscriptions with automated email funnels.',
    image_url: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600&h=400&fit=crop',
    image_alt: 'Creator Storefront Kit',
    icon_class: 'fas fa-store',
    tags: ['E-commerce', 'Digital Products', 'Payments'],
    categories: ['ecommerce', 'lifestyle'],
    badge_text: 'Monthly Plan + Transaction Fee',
    sort_order: 8,
  },
  {
    title: 'MarketSignal Radar',
    description: 'Competitive intelligence dashboard that monitors market movements, pricing shifts, and customer sentiment in real time.',
    image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&h=400&fit=crop',
    image_alt: 'MarketSignal Radar',
    icon_class: 'fas fa-signal',
    tags: ['Analytics', 'Monitoring', 'B2B SaaS'],
    categories: ['ecommerce', 'productivity'],
    badge_text: 'Subscription + Enterprise Tier',
    sort_order: 9,
  },
  {
    title: 'Creator Content Planner',
    description: 'Planning tool for creators and small teams to generate post ideas, schedule content, and repurpose top-performing formats.',
    image_url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop',
    image_alt: 'Creator Content Planner',
    icon_class: 'fas fa-calendar-check',
    tags: ['Content', 'Automation', 'Creator Economy'],
    categories: ['productivity', 'ecommerce', 'lifestyle'],
    badge_text: 'Subscription + Team Seats',
    sort_order: 10,
  },
];

const defaultTestimonials = [
  {
    quote: 'Faruk delivered an exceptional analytics dashboard that transformed how we track business metrics. Highly professional and attentive to detail.',
    name: 'Sarah Johnson',
    role: 'CEO, Tech Startup',
    avatar_url: 'https://i.ibb.co/hKgs8gm/profile.jpg',
    avatar_alt: 'Sarah Johnson',
    sort_order: 1,
  },
  {
    quote: 'Working with Faruk was a game-changer. The mobile app he built exceeded our expectations and our users love it. Great communication throughout.',
    name: 'Michael Chen',
    role: 'Product Manager, FinTech',
    avatar_url: 'https://i.ibb.co/hKgs8gm/profile.jpg',
    avatar_alt: 'Michael Chen',
    sort_order: 2,
  },
  {
    quote: 'The data analysis insights Faruk provided helped us optimize our operations and reduce costs significantly. Truly impressive work.',
    name: 'Emma Rodriguez',
    role: 'Operations Director, E-Commerce',
    avatar_url: 'https://i.ibb.co/hKgs8gm/profile.jpg',
    avatar_alt: 'Emma Rodriguez',
    sort_order: 3,
  },
];

async function seedDefaultFeaturedProjects() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM projects;');
  if (rows[0]?.count > 0) return;

  for (const project of defaultFeaturedProjects) {
    await pool.query(
      `INSERT INTO projects
        (id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        randomUUID(),
        project.title,
        project.description,
        project.image_url,
        project.image_alt,
        project.icon_class,
        project.tags,
        project.project_url,
        true,
        project.sort_order,
      ]
    );
  }
}

async function seedDefaultProducts() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM products;');
  if (rows[0]?.count > 0) return;

  for (const product of defaultProducts) {
    await pool.query(
      `INSERT INTO products
        (id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        randomUUID(),
        product.title,
        product.description,
        product.image_url,
        product.image_alt,
        product.icon_class,
        product.tags,
        product.categories,
        product.badge_text,
        product.sort_order,
        true,
      ]
    );
  }
}

async function seedDefaultTestimonials() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM testimonials;');
  if (rows[0]?.count > 0) return;

  for (const testimonial of defaultTestimonials) {
    await pool.query(
      `INSERT INTO testimonials
        (id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        randomUUID(),
        testimonial.quote,
        testimonial.name,
        testimonial.role,
        testimonial.avatar_url,
        testimonial.avatar_alt,
        testimonial.sort_order,
        true,
      ]
    );
  }
}

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id          UUID PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      country_code TEXT NOT NULL,
      telephone   TEXT NOT NULL,
      subject     TEXT NOT NULL,
      message     TEXT NOT NULL,
      source_page TEXT,
      source_context TEXT,
      ip          TEXT,
      user_agent  TEXT,
      referer     TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id          UUID PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url   TEXT NOT NULL,
      image_alt   TEXT NOT NULL,
      icon_class  TEXT NOT NULL,
      tags        TEXT[] NOT NULL DEFAULT '{}',
      project_url TEXT NOT NULL DEFAULT '#',
      is_featured BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id          UUID PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url   TEXT NOT NULL,
      image_alt   TEXT NOT NULL,
      icon_class  TEXT NOT NULL,
      tags        TEXT[] NOT NULL DEFAULT '{}',
      categories  TEXT[] NOT NULL DEFAULT '{}',
      badge_text  TEXT NOT NULL,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      is_active   BOOLEAN NOT NULL DEFAULT TRUE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id          UUID PRIMARY KEY,
      quote       TEXT NOT NULL,
      name        TEXT NOT NULL,
      role        TEXT NOT NULL,
      avatar_url  TEXT NOT NULL,
      avatar_alt  TEXT NOT NULL,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      is_active   BOOLEAN NOT NULL DEFAULT TRUE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await seedDefaultFeaturedProjects();
  await seedDefaultProducts();
  await seedDefaultTestimonials();
  console.log('Database ready.');
}

export async function insertContactSubmission(data, meta = {}) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO contact_submissions
      (id, name, email, country_code, telephone, subject, message, source_page, source_context, ip, user_agent, referer)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id, created_at`,
    [
      id,
      data.name,
      data.email,
      data.country_code,
      data.telephone,
      data.subject,
      data.message,
      data.sourcePage || null,
      data.sourceContext || null,
      meta.ip || null,
      meta.userAgent || null,
      meta.referer || null,
    ]
  );
  return result.rows[0];
}

export async function getFeaturedProjects() {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, project_url, sort_order
     FROM projects
     WHERE is_featured = TRUE
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getProducts() {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order
     FROM products
     WHERE is_active = TRUE
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getTestimonials() {
  const result = await pool.query(
    `SELECT id, quote, name, role, avatar_url, avatar_alt, sort_order
     FROM testimonials
     WHERE is_active = TRUE
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getAllProjects() {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order, created_at
     FROM projects
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getProjectById(id) {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order, created_at
     FROM projects
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function createProject(data) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO projects
      (id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order, created_at`,
    [
      id,
      data.title,
      data.description,
      data.image_url,
      data.image_alt,
      data.icon_class,
      data.tags,
      data.project_url,
      data.is_featured,
      data.sort_order,
    ]
  );

  return result.rows[0];
}

export async function updateProject(id, data) {
  const result = await pool.query(
    `UPDATE projects
     SET title = $2,
         description = $3,
         image_url = $4,
         image_alt = $5,
         icon_class = $6,
         tags = $7,
         project_url = $8,
         is_featured = $9,
         sort_order = $10
     WHERE id = $1
     RETURNING id, title, description, image_url, image_alt, icon_class, tags, project_url, is_featured, sort_order, created_at`,
    [
      id,
      data.title,
      data.description,
      data.image_url,
      data.image_alt,
      data.icon_class,
      data.tags,
      data.project_url,
      data.is_featured,
      data.sort_order,
    ]
  );

  return result.rows[0] || null;
}

export async function deleteProject(id) {
  const result = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}

export async function getAllProducts() {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active, created_at
     FROM products
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getProductById(id) {
  const result = await pool.query(
    `SELECT id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active, created_at
     FROM products
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function createProduct(data) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO products
      (id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active, created_at`,
    [
      id,
      data.title,
      data.description,
      data.image_url,
      data.image_alt,
      data.icon_class,
      data.tags,
      data.categories,
      data.badge_text,
      data.sort_order,
      data.is_active,
    ]
  );

  return result.rows[0];
}

export async function updateProduct(id, data) {
  const result = await pool.query(
    `UPDATE products
     SET title = $2,
         description = $3,
         image_url = $4,
         image_alt = $5,
         icon_class = $6,
         tags = $7,
         categories = $8,
         badge_text = $9,
         sort_order = $10,
         is_active = $11
     WHERE id = $1
     RETURNING id, title, description, image_url, image_alt, icon_class, tags, categories, badge_text, sort_order, is_active, created_at`,
    [
      id,
      data.title,
      data.description,
      data.image_url,
      data.image_alt,
      data.icon_class,
      data.tags,
      data.categories,
      data.badge_text,
      data.sort_order,
      data.is_active,
    ]
  );

  return result.rows[0] || null;
}

export async function deleteProduct(id) {
  const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}

export async function getAllTestimonials() {
  const result = await pool.query(
    `SELECT id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active, created_at
     FROM testimonials
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getTestimonialById(id) {
  const result = await pool.query(
    `SELECT id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active, created_at
     FROM testimonials
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function createTestimonial(data) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO testimonials
      (id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active, created_at`,
    [
      id,
      data.quote,
      data.name,
      data.role,
      data.avatar_url,
      data.avatar_alt,
      data.sort_order,
      data.is_active,
    ]
  );

  return result.rows[0];
}

export async function updateTestimonial(id, data) {
  const result = await pool.query(
    `UPDATE testimonials
     SET quote = $2,
         name = $3,
         role = $4,
         avatar_url = $5,
         avatar_alt = $6,
         sort_order = $7,
         is_active = $8
     WHERE id = $1
     RETURNING id, quote, name, role, avatar_url, avatar_alt, sort_order, is_active, created_at`,
    [
      id,
      data.quote,
      data.name,
      data.role,
      data.avatar_url,
      data.avatar_alt,
      data.sort_order,
      data.is_active,
    ]
  );

  return result.rows[0] || null;
}

export async function deleteTestimonial(id) {
  const result = await pool.query('DELETE FROM testimonials WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}

export default pool;
