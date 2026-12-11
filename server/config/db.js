import 'dotenv/config';
import pg from 'pg';
const { Pool } = pg;

export const databaseOptions = (env = process.env) => {
  const production = env.NODE_ENV === 'production';
  let connectionString = env.DATABASE_URL;
  if (production && connectionString) {
    const url = new URL(connectionString);
    // pg connection-string SSL parameters can override the explicit TLS object.
    for (const name of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'sslnegotiation']) {
      url.searchParams.delete(name);
    }
    connectionString = url.toString();
  }
  return {
    connectionString,
    ssl: production ? { rejectUnauthorized: true } : false,
  };
};

const pool = new Pool({
  ...databaseOptions(),
  max: 20, // Maximum connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]');
});

export const query = (text, params) => pool.query(text, params);
export default pool;