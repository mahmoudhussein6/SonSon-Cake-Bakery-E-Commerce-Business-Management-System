import { Router } from 'express';
import { protectAdmin } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { imageUpload } from '../../utils/upload.js';
import * as controller from './controller.js';
import { createExpenseSchema, updateExpenseSchema } from './validation.js';

const router = Router();

router.use(protectAdmin);
router.get('/', controller.list);
router.post('/upload-receipt', imageUpload.single('image'), controller.uploadReceipt);
router.post('/', validate({ body: createExpenseSchema }), controller.create);
router.patch('/:id', validate({ body: updateExpenseSchema }), controller.update);
router.delete('/:id', controller.remove);

export default router;
