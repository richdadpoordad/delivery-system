import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as VendorController from './vendor.controller';

const router = Router();

// All vendor routes require authentication and vendor role
router.use(authenticate);
router.use(authorize('VENDOR'));

// Dashboard
router.get('/dashboard', VendorController.getVendorDashboard);
router.get('/finance', VendorController.getVendorFinance);

// Orders
router.get('/orders', VendorController.getVendorOrders);

// Products
router.get('/products', VendorController.getVendorProducts);
router.post('/products', VendorController.createProduct);
router.put('/products/:productId', VendorController.updateProduct);
router.delete('/products/:productId', VendorController.deleteProduct);

// Profile
router.get('/profile', VendorController.getVendorProfile);
router.put('/profile', VendorController.updateVendorProfile);

export default router;
