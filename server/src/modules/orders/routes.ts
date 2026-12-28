import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { imageUpload } from '../../utils/upload.js';
import * as controller from './controller.js';
import {
  createCustomCakeOrderSchema,
  createOrderSchema,
  recordDelaySchema,
  trackOrderSchema,
  updateOrderAdminSchema,
  updateOrderStatusSchema,
} from './validation.js';

const router = Router();

// Public guest routes
router.post('/', validate({ body: createOrderSchema }), controller.createPublic);
router.post('/custom-cake', validate({ body: createCustomCakeOrderSchema }), controller.createCustomCakePublic);
router.post('/custom-cake/upload', imageUpload.single('image'), controller.uploadReferenceImage);
router.post('/track', validate({ body: trackOrderSchema }), controller.track);

// Protected admin routes
router.get('/admin/all', protectAdmin, controller.listAdmin);
router.post('/admin/manual', protectAdmin, validate({ body: createOrderSchema }), controller.createManualAdmin);
router.get('/admin/:id', protectAdmin, controller.getOneAdmin);
router.patch('/admin/:id/status', protectAdmin, validate({ body: updateOrderStatusSchema }), controller.updateStatus);
router.patch('/admin/:id', protectAdmin, validate({ body: updateOrderAdminSchema }), controller.updateDetails);
router.post('/admin/:id/delay', protectAdmin, validate({ body: recordDelaySchema }), controller.recordDelay);

export default router;
