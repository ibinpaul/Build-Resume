import { Router } from 'express';
import { parseResume, parseCertificate } from '../controllers/parserController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { uploadSingleFile } from '../middlewares/uploadMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.post('/resume', uploadSingleFile, parseResume);
router.post('/certificate', uploadSingleFile, parseCertificate);

export default router;
