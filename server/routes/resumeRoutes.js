import { Router } from 'express';
import { exportResumePdf } from '../controllers/resumeController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.post('/export-pdf', exportResumePdf);

export default router;