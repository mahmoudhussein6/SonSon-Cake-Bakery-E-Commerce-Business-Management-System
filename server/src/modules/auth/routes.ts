import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './controller.js';
import { changePasswordSchema, loginSchema } from './validation.js';

const router = Router();

router.post('/login', validate({ body: loginSchema }), controller.login);
router.post('/logout', controller.logout);
router.get('/me', protectAdmin, controller.me);
router.patch('/change-password', protectAdmin, validate({ body: changePasswordSchema }), controller.changePassword);

export default router;
