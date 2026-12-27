import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import * as MpesaController from './mpesa.controller';

const router = Router();

// Customer-initiated STK Push & polling
router.post('/stk-push', authenticate, MpesaController.initiateStkPush);
router.get('/status/:orderId', authenticate, MpesaController.getPaymentStatus);

// Safaricom Daraja callback (public HTTPS, no login/CSRF, protected by secret in URL)
router.post('/callback/:secret', MpesaController.darajaCallback);
router.post('/callback', MpesaController.darajaCallback);

export default router;
