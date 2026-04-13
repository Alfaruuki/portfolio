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

  await seedDefaultFeaturedProjects();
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

export default pool;
