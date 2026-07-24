import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import pool from './config/db.js';

const PORT = process.env.PORT || 5000;

// Test DB Connection on Startup
pool.query('SELECT NOW()')
  .then(() => console.log('✅ PostgreSQL Connection Pool Initialized'))
  .catch((err) => console.error('⚠️ PostgreSQL Connection Failed:', err.message));

app.listen(PORT, () => {
  console.log(`🚀 Backend server listening on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});