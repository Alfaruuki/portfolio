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

const defaultAboutContent = {
  headline: 'About',
  paragraphs: [
    "I'm Faruk Adewale Yekeen, a Data Analyst & Full-Stack Developer with a passion for creating data-driven solutions that solve real business problems. My expertise combines analytics insights with modern development practices.",
    "I specialize in three core areas: data analysis and visualization, web development, and artificial intelligence solutions. Whether it's building scalable web applications, analyzing complex datasets, or implementing AI-powered features, I bring a holistic approach to every project.",
    "My journey started in data analysis, where I learned to extract insights from raw data. I've since expanded into full-stack development and AI integration, helping startups and established companies automate processes, make smarter decisions, and scale their operations.",
    "I believe in continuous learning and staying at the forefront of technology. Every project is an opportunity to deliver not just code, but business value. Let's work together to turn your ideas into impactful solutions.",
  ],
  profile_image_url: 'assets/founder.jpeg',
  profile_image_alt: 'Faruk A Yekeen',
};

const defaultWorkHistory = [
  {
    company: 'Houserite',
    date_range: 'APRIL 2025 - PRESENT (1 year +)',
    position: 'Full Stack Developer (Freelance)',
    highlights: [
      'Developed a Flutter mobile app (25+ screens) with property listings, authentication, Google Maps integration, property images and videos upload.',
      'Built a Python FastAPI backend with PostgreSQL and deployed production services on Railway with Docker and CI/CD.',
      'Developed the landing page and integrated it with the backend services.',
    ],
    sort_order: 1,
    is_active: true,
  },
  {
    company: 'Josh Water jobs',
    date_range: 'JANUARY 2025 - MARCH 2025 (3 months)',
    position: 'Data-Oriented Full Stack Developer (Contract)',
    highlights: [
      'Built a React.js dashboard and Node.js/Express data-processing workflows for unstructured job description categorization.',
      'Implemented dynamic keyword-matching logic and optimized MongoDB aggregation queries to surface in-demand skills and trends.',
    ],
    sort_order: 2,
    is_active: true,
  },
  {
    company: 'Career Connect Academy',
    date_range: 'MARCH 2023 - DECEMBER 2024 (1 year 9 months)',
    position: 'Web Developer (Intern & Junior)',
    highlights: [
      'Designed and deployed 15+ custom WordPress themes and static websites for small businesses and startups.',
      'Improved site performance and SEO through asset optimization, clean frontend implementation, and ongoing maintenance.',
    ],
    sort_order: 3,
    is_active: true,
  },
];

// Personal property-management snapshot (kept server-side; never shipped to the
// browser as static data). Mirrors the shape used by the properties dashboard.
const defaultPropertyPortfolio = {
  properties: [
    {
      id: 'prop-001',
      name: 'Cedar Heights Residences',
      type: 'Apartment Complex',
      address: '12 Lekki Phase 1',
      city: 'Lagos',
      postalCode: '101233',
      country: 'Nigeria',
      description: 'Premium apartment community facing a landscaped courtyard with concierge and rooftop lounge.',
      unitsTotal: 18,
      purchaseDate: '2020-03-12',
      purchasePrice: 320000000,
      estimatedValue: 480000000,
      status: 'Active',
      notes: 'Strong occupancy in premium units. Long-term tenants are in place.'
    },
    {
      id: 'prop-002',
      name: 'Harbor Point',
      type: 'Commercial Tower',
      address: '24 Victoria Island Road',
      city: 'Lagos',
      postalCode: '101241',
      country: 'Nigeria',
      description: 'Mixed-use commercial tower with offices and retail spaces serving tech and finance tenants.',
      unitsTotal: 9,
      purchaseDate: '2018-09-04',
      purchasePrice: 540000000,
      estimatedValue: 720000000,
      status: 'Active',
      notes: 'Retail occupancy is seasonally variable, but office demand remains stable.'
    },
    {
      id: 'prop-003',
      name: 'North Ridge Suites',
      type: 'Townhouses',
      address: '8 Gwarinpa Crescent',
      city: 'Abuja',
      postalCode: '900211',
      country: 'Nigeria',
      description: 'High-demand family townhouses with low vacancy and dedicated service spaces.',
      unitsTotal: 12,
      purchaseDate: '2021-01-21',
      purchasePrice: 210000000,
      estimatedValue: 295000000,
      status: 'Renovation',
      notes: 'Roof and plumbing works underway on units 4A-6C.'
    }
  ],
  units: [
    { id: 'unit-001', propertyId: 'prop-001', number: '2B', floor: '2', type: '2 Bedroom', bedrooms: 2, bathrooms: 2, size: 1200, rent: 175000, status: 'Occupied', tenantId: 'tenant-001' },
    { id: 'unit-002', propertyId: 'prop-001', number: '1A', floor: '1', type: '1 Bedroom', bedrooms: 1, bathrooms: 1, size: 850, rent: 120000, status: 'Occupied', tenantId: 'tenant-002' },
    { id: 'unit-003', propertyId: 'prop-001', number: '3C', floor: '3', type: '3 Bedroom', bedrooms: 3, bathrooms: 2, size: 1550, rent: 220000, status: 'Vacant' },
    { id: 'unit-004', propertyId: 'prop-002', number: '12', floor: '12', type: 'Office Suite', bedrooms: 0, bathrooms: 1, size: 720, rent: 380000, status: 'Occupied', tenantId: 'tenant-003' },
    { id: 'unit-005', propertyId: 'prop-002', number: '08', floor: '8', type: 'Office Suite', bedrooms: 0, bathrooms: 1, size: 660, rent: 330000, status: 'Vacant' },
    { id: 'unit-006', propertyId: 'prop-003', number: '4A', floor: '4', type: 'Townhouse', bedrooms: 3, bathrooms: 3, size: 1740, rent: 260000, status: 'Maintenance' }
  ],
  tenants: [
    { id: 'tenant-001', firstName: 'John', lastName: 'Smith', email: 'john.smith@email.com', phone: '+234 801 223 4455', status: 'Active', propertyId: 'prop-001', unitId: 'unit-001', monthlyRent: 175000, leaseEnd: '2027-09-30', balance: 0 },
    { id: 'tenant-002', firstName: 'Sarah', lastName: 'Ali', email: 'sarah.ali@email.com', phone: '+234 701 778 9011', status: 'Active', propertyId: 'prop-001', unitId: 'unit-002', monthlyRent: 120000, leaseEnd: '2026-12-01', balance: 240000 },
    { id: 'tenant-003', firstName: 'Musa', lastName: 'Okafor', email: 'musa.okafor@company.com', phone: '+234 815 667 3310', status: 'Active', propertyId: 'prop-002', unitId: 'unit-004', monthlyRent: 380000, leaseEnd: '2027-02-14', balance: 0 }
  ],
  activity: [
    { text: 'John Smith paid ₦175,000', date: 'Today, 9:30 AM', variant: 'success' },
    { text: 'Expense added for Cedar Heights maintenance', date: 'Today, 8:00 AM', variant: 'neutral' },
    { text: 'Lease renewed for Sarah Ali', date: 'Yesterday', variant: 'success' },
    { text: 'Maintenance request completed: Unit 2B water heater', date: '2 days ago', variant: 'warning' }
  ]
};

async function seedDefaultPropertyPortfolio() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM property_portfolio;');
  if (rows[0]?.count > 0) return;

  await pool.query(
    `INSERT INTO property_portfolio (id, data) VALUES (1, $1)
     ON CONFLICT (id) DO NOTHING`,
    [JSON.stringify(defaultPropertyPortfolio)]
  );
}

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

async function seedDefaultAboutContent() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM about_content;');
  if (rows[0]?.count > 0) return;

  await pool.query(
    `INSERT INTO about_content
      (id, headline, paragraphs, profile_image_url, profile_image_alt)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      randomUUID(),
      defaultAboutContent.headline,
      defaultAboutContent.paragraphs,
      defaultAboutContent.profile_image_url,
      defaultAboutContent.profile_image_alt,
    ]
  );
}

async function seedDefaultWorkHistory() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM work_history;');
  if (rows[0]?.count > 0) return;

  for (const entry of defaultWorkHistory) {
    await pool.query(
      `INSERT INTO work_history
        (id, company, date_range, position, highlights, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        randomUUID(),
        entry.company,
        entry.date_range,
        entry.position,
        entry.highlights,
        entry.sort_order,
        entry.is_active,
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

  await pool.query(`
    CREATE TABLE IF NOT EXISTS about_content (
      id                UUID PRIMARY KEY,
      headline          TEXT NOT NULL DEFAULT 'About',
      paragraphs        TEXT[] NOT NULL DEFAULT '{}',
      profile_image_url TEXT NOT NULL,
      profile_image_alt TEXT NOT NULL,
      updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS work_history (
      id          UUID PRIMARY KEY,
      company     TEXT NOT NULL,
      date_range  TEXT NOT NULL,
      position    TEXT NOT NULL,
      highlights  TEXT[] NOT NULL DEFAULT '{}',
      sort_order  INTEGER NOT NULL DEFAULT 0,
      is_active   BOOLEAN NOT NULL DEFAULT TRUE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS client_feedback (
      id              UUID PRIMARY KEY,
      client_name     TEXT NOT NULL,
      client_email    TEXT NOT NULL,
      company         TEXT,
      project_name    TEXT,
      client_photo_url TEXT,
      client_photo_alt TEXT,
      rating          INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      feedback_text   TEXT NOT NULL,
      recommend       BOOLEAN NOT NULL DEFAULT TRUE,
      allow_public    BOOLEAN NOT NULL DEFAULT FALSE,
      status          TEXT NOT NULL DEFAULT 'new',
      reviewed_at     TIMESTAMPTZ,
      created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE client_feedback ADD COLUMN IF NOT EXISTS client_photo_url TEXT;`);
  await pool.query(`ALTER TABLE client_feedback ADD COLUMN IF NOT EXISTS client_photo_alt TEXT;`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS property_portfolio (
      id          INTEGER PRIMARY KEY CHECK (id = 1),
      data        JSONB NOT NULL,
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await seedDefaultFeaturedProjects();
  await seedDefaultProducts();
  await seedDefaultTestimonials();
  await seedDefaultAboutContent();
  await seedDefaultWorkHistory();
  await seedDefaultPropertyPortfolio();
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

export async function getContactLeads() {
  const result = await pool.query(
    `WITH ranked_contacts AS (
       SELECT
         email,
         name,
         subject,
         source_page,
         created_at,
         COUNT(*) OVER (PARTITION BY email) AS submission_count,
         ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at DESC) AS rn
       FROM contact_submissions
       WHERE email IS NOT NULL
         AND TRIM(email) <> ''
     )
     SELECT
       email,
       name,
       subject,
       source_page,
       created_at AS last_contacted_at,
       submission_count::int
     FROM ranked_contacts
     WHERE rn = 1
     ORDER BY created_at DESC`
  );

  return result.rows;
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

export async function getAboutContent() {
  const result = await pool.query(
    `SELECT id, headline, paragraphs, profile_image_url, profile_image_alt, updated_at
     FROM about_content
     ORDER BY created_at ASC
     LIMIT 1`
  );

  return result.rows[0] || null;
}

export async function updateAboutContent(data) {
  const existing = await getAboutContent();

  if (!existing) {
    const id = randomUUID();
    const created = await pool.query(
      `INSERT INTO about_content
        (id, headline, paragraphs, profile_image_url, profile_image_alt, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING id, headline, paragraphs, profile_image_url, profile_image_alt, updated_at`,
      [id, data.headline, data.paragraphs, data.profile_image_url, data.profile_image_alt]
    );
    return created.rows[0];
  }

  const updated = await pool.query(
    `UPDATE about_content
     SET headline = $2,
         paragraphs = $3,
         profile_image_url = $4,
         profile_image_alt = $5,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, headline, paragraphs, profile_image_url, profile_image_alt, updated_at`,
    [existing.id, data.headline, data.paragraphs, data.profile_image_url, data.profile_image_alt]
  );

  return updated.rows[0] || null;
}

export async function getWorkHistory() {
  const result = await pool.query(
    `SELECT id, company, date_range, position, highlights, sort_order
     FROM work_history
     WHERE is_active = TRUE
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getAllWorkHistory() {
  const result = await pool.query(
    `SELECT id, company, date_range, position, highlights, sort_order, is_active, created_at
     FROM work_history
     ORDER BY sort_order ASC, created_at ASC`
  );

  return result.rows;
}

export async function getWorkHistoryById(id) {
  const result = await pool.query(
    `SELECT id, company, date_range, position, highlights, sort_order, is_active, created_at
     FROM work_history
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function createWorkHistory(data) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO work_history
      (id, company, date_range, position, highlights, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, company, date_range, position, highlights, sort_order, is_active, created_at`,
    [id, data.company, data.date_range, data.position, data.highlights, data.sort_order, data.is_active]
  );

  return result.rows[0];
}

export async function updateWorkHistory(id, data) {
  const result = await pool.query(
    `UPDATE work_history
     SET company = $2,
         date_range = $3,
         position = $4,
         highlights = $5,
         sort_order = $6,
         is_active = $7
     WHERE id = $1
     RETURNING id, company, date_range, position, highlights, sort_order, is_active, created_at`,
    [id, data.company, data.date_range, data.position, data.highlights, data.sort_order, data.is_active]
  );

  return result.rows[0] || null;
}

export async function deleteWorkHistory(id) {
  const result = await pool.query('DELETE FROM work_history WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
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

export async function createClientFeedback(data) {
  const id = randomUUID();
  const result = await pool.query(
    `INSERT INTO client_feedback
      (id, client_name, client_email, company, project_name, client_photo_url, client_photo_alt, rating, feedback_text, recommend, allow_public, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'new')
     RETURNING id, client_name, client_email, company, project_name, client_photo_url, client_photo_alt, rating, feedback_text, recommend, allow_public, status, reviewed_at, created_at`,
    [
      id,
      data.client_name,
      data.client_email,
      data.company,
      data.project_name,
      data.client_photo_url,
      data.client_photo_alt,
      data.rating,
      data.feedback_text,
      data.recommend,
      data.allow_public,
    ]
  );

  return result.rows[0];
}

export async function getAllClientFeedback() {
  const result = await pool.query(
    `SELECT id, client_name, client_email, company, project_name, client_photo_url, client_photo_alt, rating, feedback_text, recommend, allow_public, status, reviewed_at, created_at
     FROM client_feedback
     ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function getClientFeedbackById(id) {
  const result = await pool.query(
    `SELECT id, client_name, client_email, company, project_name, client_photo_url, client_photo_alt, rating, feedback_text, recommend, allow_public, status, reviewed_at, created_at
     FROM client_feedback
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function updateClientFeedback(id, data) {
  const result = await pool.query(
    `UPDATE client_feedback
     SET status = $2,
         allow_public = $3,
         reviewed_at = CASE
           WHEN $2 IN ('reviewed', 'archived') THEN NOW()
           ELSE reviewed_at
         END
     WHERE id = $1
     RETURNING id, client_name, client_email, company, project_name, client_photo_url, client_photo_alt, rating, feedback_text, recommend, allow_public, status, reviewed_at, created_at`,
    [id, data.status, data.allow_public]
  );

  return result.rows[0] || null;
}

export async function deleteClientFeedback(id) {
  const result = await pool.query('DELETE FROM client_feedback WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
}

export async function getPropertyPortfolioData() {
  const result = await pool.query('SELECT data FROM property_portfolio WHERE id = 1');
  return result.rows[0]?.data || null;
}

export async function savePropertyPortfolioData(data) {
  const result = await pool.query(
    `INSERT INTO property_portfolio (id, data, updated_at)
     VALUES (1, $1, NOW())
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
     RETURNING data`,
    [JSON.stringify(data)]
  );
  return result.rows[0]?.data || null;
}

export default pool;
