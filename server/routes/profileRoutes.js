import { Router } from 'express';
import {
  getProfile,
  updatePersonalDetails,
  createExperience,
  createProject,
  setSkills,
} from '../controllers/profileController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import {
  personalInfoSchema,
  experienceSchema,
  projectSchema,
} from '../utils/profileSchemas.js';

const router = Router();

// Protect all profile endpoints with JWT middleware
router.use(authenticateToken);

router.get('/', getProfile);
router.put('/personal', validateBody(personalInfoSchema), updatePersonalDetails);
router.post('/experience', validateBody(experienceSchema), createExperience);
router.post('/projects', validateBody(projectSchema), createProject);
router.put('/skills', setSkills);

export default router;