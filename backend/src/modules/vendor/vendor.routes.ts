import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import {
  getVendorStats,
  getVendorProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateShopStatus,
  getVendorCustomers,
  getVendorNotifications,
  getVendorLocations,
  getVendorProfile,
  updateVendorProfile,
  getVendorPayouts,
  requestVendorPayout,
  getVendorOrders,
  acceptVendorOrder,
  rejectVendorOrder,
  prepareVendorOrder,
  readyVendorOrder,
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

// Dashboard data used by the vendor sidebar pages
router.get('/customers', getVendorCustomers);
router.get('/notifications', getVendorNotifications);
router.get('/locations', getVendorLocations);
router.get('/payouts', getVendorPayouts);
router.post('/payouts', requestVendorPayout);
router.get('/profile', getVendorProfile);
router.patch('/profile', updateVendorProfile);

// Order management (vendor-owned)
router.get('/orders', getVendorOrders);
router.post('/orders/:id/accept', acceptVendorOrder);
router.post('/orders/:id/reject', rejectVendorOrder);
router.post('/orders/:id/prepare', prepareVendorOrder);
router.post('/orders/:id/ready', readyVendorOrder);

// POST /api/vendor/products - Create a new product
router.post('/products', createProduct);

// PATCH /api/vendor/products/:productId - Update product
router.patch('/products/:productId', updateProduct);

// DELETE /api/vendor/products/:productId - Delete product
router.delete('/products/:productId', deleteProduct);

export default router;
