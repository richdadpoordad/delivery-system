import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { apiLimiter } from '../../middlewares/rateLimiter';
import * as ProductController from './product.controller';
import * as ImageSearchController from './image-search.controller';

const router = Router();

// Public
router.get('/', apiLimiter, ProductController.listProducts);
router.get('/marketplace', apiLimiter, ProductController.listMarketplace);
router.get('/categories', apiLimiter, ProductController.listCategories);
router.get('/:id', apiLimiter, ProductController.getProduct);

// Image Search (requires authentication)
router.get('/images/search', authenticate, ImageSearchController.searchImages);
router.get('/images/browse', authenticate, ImageSearchController.browseImages);
router.get('/images/category/:category', authenticate, ImageSearchController.searchByCategory);

// Vendor-only
router.post('/', authenticate, authorize('VENDOR'), ProductController.createProduct);
router.put('/:id', authenticate, authorize('VENDOR'), ProductController.updateProduct);
router.delete('/:id', authenticate, authorize('VENDOR', 'ADMIN'), ProductController.deleteProduct);

export default router;
