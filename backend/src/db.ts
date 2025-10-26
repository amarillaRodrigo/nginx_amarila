import { Pool } from "pg";

const required = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
};

const pool = new Pool({
  host: required('PGHOST'),
  user: required('PGUSER'),
  password: required('PGPASSWORD'),
  database: required('PGDATABASE'),
  port: parseInt(required('PGPORT'), 10),
  max: 10,
});

// Ensure table exists
export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      titulo VARCHAR(255) NOT NULL,
      descripcion TEXT,
      estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

export async function query(q: string, params: any[] = []) {
  const res = await pool.query(q, params);
  return res;
}