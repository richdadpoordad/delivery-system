import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import {
  getVendorStats,
  getVendorProducts,
  updateProduct,
} from './vendor.controller';

const router = Router();

// All routes require vendor authentication
router.use(authenticate);
router.use(authorize('VENDOR'));

// GET /api/vendor/stats - Get vendor dashboard statistics
router.get('/stats', getVendorStats);

// GET /api/vendor/products - Get vendor's products
router.get('/products', getVendorProducts);

// PATCH /api/vendor/products/:productId - Update product
router.patch('/products/:productId', updateProduct);

export default router;
