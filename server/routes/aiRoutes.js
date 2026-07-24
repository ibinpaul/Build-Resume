import { Router } from 'express';
import { enhanceBullet, generateSummary, tailorProfile } from '../controllers/aiController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.post('/enhance-bullet', enhanceBullet);
router.post('/generate-summary', generateSummary);
router.post('/tailor-profile', tailorProfile);

export default router;