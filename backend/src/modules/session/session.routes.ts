import { Router } from 'express';
import { SessionController } from './session.controller';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { requireSession } from '../../middlewares/session';
import { Role } from '../../types/enums';

const router = Router();

// All session routes require authentication
router.use(authenticate);

// User session management
router.get('/my-sessions', SessionController.getMySessions);
router.get('/current', SessionController.getCurrentSession);
router.delete('/:sessionId', SessionController.terminateSession);
router.post('/terminate-others', SessionController.terminateOtherSessions);
router.post('/terminate-all', SessionController.terminateAllSessions);
router.post('/extend', requireSession, SessionController.extendSession);

// Admin session management
router.get('/stats', authorize(Role.ADMIN, Role.DISPATCHER), SessionController.getSessionStats);
router.post('/admin/cleanup', authorize(Role.ADMIN), SessionController.cleanupExpiredSessions);
router.delete('/admin/user/:userId', authorize(Role.ADMIN), SessionController.forceTerminateUserSessions);

export default router;
