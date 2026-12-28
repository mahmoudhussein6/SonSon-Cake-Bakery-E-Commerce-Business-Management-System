import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import * as controller from './controller.js';

const router = Router();

router.use(protectAdmin);
router.get('/dashboard', controller.dashboard);
router.get('/financial', controller.financial);

export default router;
