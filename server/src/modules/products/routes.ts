import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { imageUpload } from '../../utils/upload.js';
import * as controller from './controller.js';
import { createProductSchema, updateProductSchema } from './validation.js';

const router = Router();

router.get('/', controller.listPublic);
router.get('/admin/all', protectAdmin, controller.listAdmin);
router.get('/admin/:id', protectAdmin, controller.getOneAdmin);
router.get('/:id', controller.getOne);
router.post('/upload-images', protectAdmin, imageUpload.array('images', 6), controller.uploadImages);
router.post('/', protectAdmin, validate({ body: createProductSchema }), controller.create);
router.patch('/:id', protectAdmin, validate({ body: updateProductSchema }), controller.update);
router.delete('/:id', protectAdmin, controller.remove);

export default router;
