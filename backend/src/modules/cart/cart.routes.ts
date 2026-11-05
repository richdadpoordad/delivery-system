import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { apiLimiter } from '../../middlewares/rateLimiter';
import * as CartController from './cart.controller';

const router = Router();

// All cart endpoints require authentication
router.get('/', authenticate, CartController.getCart);
router.post('/', authenticate, CartController.addToCart);
router.put('/:productId', authenticate, CartController.updateCartItem);
router.delete('/:productId', authenticate, CartController.removeFromCart);
router.delete('/', authenticate, CartController.clearCart);

export default router;
