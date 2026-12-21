import { Router } from 'express';
import express from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import * as Controller from './vendor-personal-info.controller';

/**
 * Vendor personal-information routes.
 *
 * Mounted in `src/index.ts` BEFORE the global 1 MB JSON parser because the
 * submission carries two base64 ID scans, so this router installs its own
 * 12 MB body limit.
 *
 * Authorisation: the caller must be an authenticated VENDOR. The record is
 * always resolved from the JWT subject — a vendor can never request someone
 * else's data by id.
 */
const router = Router();

router.use(express.json({ limit: '12mb' }));
router.use(authenticate);
router.use(authorize('VENDOR'));

router.get('/', Controller.getMine);
router.get('/status', Controller.getStatus);
router.post('/', Controller.submit);

router.post('/phone/send-otp', Controller.sendPhoneOtp);
router.post('/phone/verify-otp', Controller.verifyPhoneOtp);
router.post('/email/send-otp', Controller.sendEmailOtp);
router.post('/email/verify-otp', Controller.verifyEmailOtp);

router.get('/id/:side', Controller.getIdDocument);

export default router;
