import { Router } from 'express';
import { handleChapaWebhook, verifyChapaPayment } from './chapa.controller';
import { authenticate } from '../../middlewares/authenticate';

const router = Router();

// Webhook endpoint (no authentication - called by Chapa)
router.post('/webhook', handleChapaWebhook);

// Manual verification endpoint (authenticated)
router.get('/verify/:txRef', authenticate, verifyChapaPayment);

export default router;
