import 'dotenv/config';
import { getJwtSecret } from './config/env.js';

import app from './app.js';
import pool from './config/db.js';

// Refuse to start if authentication would be insecure.
getJwtSecret();

const PORT = process.env.PORT || 5000;

// Test DB Connection on Startup
pool.query('SELECT NOW()')
  .then(() => console.log('✅ PostgreSQL Connection Pool Initialized'))
  .catch((err) => console.error('⚠️ PostgreSQL Connection Failed:', err.message));

app.listen(PORT, () => {
  console.log(`🚀 Backend server listening on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});