import { Router } from 'express';
import { syncGitHub } from '../controllers/githubController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/sync', authenticateToken, syncGitHub);

export default router;