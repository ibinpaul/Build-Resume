import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import 'dotenv/config';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import githubRoutes from './routes/githubRoutes.js';
import parserRoutes from './routes/parserRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import { errorHandler } from './middlewares/errorMiddleware.js';

const app = express();

const allowedOrigin = process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173');
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(cors({ origin: (origin, cb) => cb(null, !origin || origin === allowedOrigin), credentials: true }));
app.use(express.json({ limit: '100kb' }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again later.' } });
app.use(['/api/auth/login', '/api/auth/register'], authLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/parser', parserRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/resume', resumeRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
// Server Healthcheck Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});