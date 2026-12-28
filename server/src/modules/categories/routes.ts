import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { imageUpload } from '../../utils/upload.js';
import * as controller from './controller.js';
import { createCategorySchema, updateCategorySchema } from './validation.js';

const router = Router();

router.get('/', controller.listPublic);
router.get('/admin/all', protectAdmin, controller.listAdmin);
router.get('/:id', controller.getOne);
router.post('/upload-image', protectAdmin, imageUpload.single('image'), controller.uploadImage);
router.post('/', protectAdmin, validate({ body: createCategorySchema }), controller.create);
router.patch('/:id', protectAdmin, validate({ body: updateCategorySchema }), controller.update);
router.delete('/:id', protectAdmin, controller.remove);

export default router;
