import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import {
  getVendorStats,
  getVendorProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateShopStatus,
} from './vendor.controller';

const router = Router();

// All routes require vendor authentication
router.use(authenticate);
router.use(authorize('VENDOR'));

// GET /api/vendor/stats - Get vendor dashboard statistics
router.get('/stats', getVendorStats);
router.patch('/shop', updateShopStatus);

// GET /api/vendor/products - Get vendor's products
router.get('/products', getVendorProducts);

// POST /api/vendor/products - Create a new product
router.post('/products', createProduct);

// PATCH /api/vendor/products/:productId - Update product
router.patch('/products/:productId', updateProduct);

// DELETE /api/vendor/products/:productId - Delete product
router.delete('/products/:productId', deleteProduct);

export default router;
