import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as VendorController from './vendor.controller';

const router = Router();

// All vendor routes require authentication and vendor role
router.use(authenticate);
router.use(authorize('VENDOR'));

// Dashboard & Stats
router.get('/dashboard', VendorController.getVendorDashboard);
router.get('/stats', VendorController.getVendorStats);
router.get('/finance', VendorController.getVendorFinance);

// Payouts
router.get('/payouts', VendorController.getVendorPayouts);
router.post('/payouts', VendorController.requestVendorPayout);

// Customers, Locations & Notifications
router.get('/customers', VendorController.getVendorCustomers);
router.get('/locations', VendorController.getVendorLocations);
router.get('/notifications', VendorController.getVendorNotifications);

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
router.patch('/profile', VendorController.updateVendorProfile);

export default router;
