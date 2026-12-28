import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './controller.js';
import { createReviewSchema, updateReviewSchema } from './validation.js';

const router = Router();

router.get('/', controller.listPublic);
router.post('/', validate({ body: createReviewSchema }), controller.create);

router.get('/admin/all', protectAdmin, controller.listAdmin);
router.patch('/:id', protectAdmin, validate({ body: updateReviewSchema }), controller.update);
router.delete('/:id', protectAdmin, controller.remove);

export default router;
