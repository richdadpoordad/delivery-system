import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import {
  uploadPaymentScreenshot,
  getOrderScreenshots,
  verifyPaymentScreenshot,
  getPendingScreenshots
} from './screenshot.controller';

const router = Router();

// Customer routes
router.post('/screenshot/upload', authenticate, uploadPaymentScreenshot);
router.get('/screenshot/:orderId', authenticate, getOrderScreenshots);

// Admin routes
router.post(
  '/admin/screenshots/:id/verify',
  authenticate,
  verifyPaymentScreenshot
);
router.get(
  '/admin/screenshots/pending',
  authenticate,
  getPendingScreenshots
);

export default router;
