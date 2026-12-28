import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './controller.js';
import { createPaymentSchema, verifyPaymentSchema } from './validation.js';

const router = Router();

router.use(protectAdmin);
router.get('/', controller.list);
router.post('/', validate({ body: createPaymentSchema }), controller.create);
router.patch('/:id/verify', validate({ body: verifyPaymentSchema }), controller.verify);

export default router;
