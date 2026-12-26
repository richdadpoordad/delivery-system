import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as CustomerController from './customer.controller';

const router = Router();

// All customer routes require authentication
router.use(authenticate);
router.use(authorize('CUSTOMER', 'BUYER'));

// Dashboard
router.get('/dashboard', CustomerController.getCustomerDashboard);
router.get('/orders', CustomerController.getCustomerOrders);

// Cart
router.get('/cart', CustomerController.getCustomerCart);
router.post('/cart', CustomerController.addToCart);
router.put('/cart/:itemId', CustomerController.updateCartItem);
router.delete('/cart/:itemId', CustomerController.removeFromCart);
router.delete('/cart', CustomerController.clearCart);

// Favorites
router.get('/favorites', CustomerController.getCustomerFavorites);
router.post('/favorites/toggle', CustomerController.toggleFavorite);

// Addresses
router.get('/addresses', CustomerController.getCustomerAddresses);
router.post('/addresses', CustomerController.addCustomerAddress);

export default router;
