import { Router } from 'express';
import { authenticate, authorOnly } from '../middleware/auth';
import { getAuthorDashboard } from '../controllers/dashboardController';

const router = Router();

router.get('/', authenticate, authorOnly, getAuthorDashboard);

export default router;
