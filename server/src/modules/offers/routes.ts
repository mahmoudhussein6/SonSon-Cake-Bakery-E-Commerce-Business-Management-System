import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './controller.js';
import { createOfferSchema, updateOfferSchema } from './validation.js';

const router = Router();

router.get('/', controller.listPublic);
router.get('/admin/all', protectAdmin, controller.listAdmin);
router.post('/', protectAdmin, validate({ body: createOfferSchema }), controller.create);
router.patch('/:id', protectAdmin, validate({ body: updateOfferSchema }), controller.update);
router.delete('/:id', protectAdmin, controller.remove);

export default router;
