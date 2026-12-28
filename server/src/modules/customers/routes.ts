import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './controller.js';
import { updateCustomerSchema } from './validation.js';

const router = Router();

router.use(protectAdmin);
router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.patch('/:id', validate({ body: updateCustomerSchema }), controller.update);

export default router;
