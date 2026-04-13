import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('railway') ? { rejectUnauthorized: false } : false,
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  console.log('Database ready.');
}

export async function insertContactSubmission(data, meta = {}) {
  const result = await pool.query(
    `INSERT INTO contact_submissions
      (name, email, country_code, telephone, subject, message, source_page, source_context, ip, user_agent, referer)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id, created_at`,
    [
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

export default pool;
