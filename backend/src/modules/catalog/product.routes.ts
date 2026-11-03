import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { apiLimiter } from '../../middlewares/rateLimiter';
import * as ProductController from './product.controller';

const router = Router();

// Public
router.get('/', apiLimiter, ProductController.listProducts);
router.get('/categories', apiLimiter, ProductController.listCategories);
router.get('/:id', apiLimiter, ProductController.getProduct);

// Vendor-only
router.post('/', authenticate, authorize('VENDOR'), ProductController.createProduct);
router.put('/:id', authenticate, authorize('VENDOR'), ProductController.updateProduct);
router.delete('/:id', authenticate, authorize('VENDOR', 'ADMIN'), ProductController.deleteProduct);

export default router;
