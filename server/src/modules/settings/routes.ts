import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { imageUpload } from '../../utils/upload.js';
import * as controller from './controller.js';
import { updateSettingsSchema } from './validation.js';

const router = Router();

router.get('/', controller.getPublicSettings);
router.patch('/', protectAdmin, validate({ body: updateSettingsSchema }), controller.updateAdminSettings);
router.post('/upload-asset', protectAdmin, imageUpload.single('image'), controller.uploadAsset);

export default router;
