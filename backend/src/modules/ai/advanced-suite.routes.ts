import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { aiChatLimiter, aiPublicLimiter } from '../../middlewares/rateLimiter';
import * as Suite from './advanced-suite.service';

const router = Router();
const adminOnly = authorize('ADMIN', 'ADMINISTRATOR');

// Admin: list & toggle AI functions (31-45) + accuracy/cost telemetry
router.get('/features', authenticate, adminOnly, (_req: Request, res: Response) => {
  res.json({ success: true, features: Suite.listAdvancedFeatures() });
});

router.patch('/features/:key', authenticate, adminOnly, (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = Suite.setAdvancedFeatureEnabled(req.params.key, Boolean(req.body?.enabled));
    res.json({ success: true, feature: updated });
  } catch (err) {
    next(err);
  }
});

// 31. Voice ordering (EN / SW)
router.post('/voice-order', aiPublicLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lang = req.body?.language === 'sw' ? 'sw' : 'en';
    const data = await Suite.parseVoiceOrder(req.body?.transcript, lang);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 32. Photo search
router.post('/photo-search', aiPublicLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.searchByPhoto(req.body || {});
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 33. One-tap reorder & predicted shopping list (Customer)
router.get('/reorder-suggestions', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.getReorderAndShoppingList(req.user!.sub);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 34. Address correction from landmarks & past drop-offs
router.post('/address-correct', authenticate, aiChatLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.correctDeliveryAddress(
      req.user!.sub,
      req.body?.address || '',
      req.body?.landmark,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 35. Product substitution suggestions
router.get('/substitutes/:productId', aiPublicLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.suggestProductSubstitutes(req.params.productId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 36. AI menu/catalogue import (Vendor/Admin)
router.post(
  '/menu-import',
  authenticate,
  authorize('VENDOR', 'ADMIN', 'ADMINISTRATOR'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.importMenuCatalogue(req.body?.text || '');
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 37. Vendor business assistant
router.get(
  '/vendor-insights',
  authenticate,
  authorize('VENDOR', 'ADMIN', 'ADMINISTRATOR'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.getVendorBusinessInsights(req.user!.sub);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 38. Product photo quality check (Vendor)
router.post(
  '/photo-quality',
  authenticate,
  authorize('VENDOR', 'ADMIN', 'ADMINISTRATOR'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.checkProductPhotoQuality(req.body || {});
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 39. Driver voice assistant
router.post(
  '/driver-voice',
  authenticate,
  authorize('DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN', 'ADMINISTRATOR'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lang = req.body?.language === 'sw' ? 'sw' : 'en';
      const data = await Suite.parseDriverVoiceCommand(req.body?.transcript, lang);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 40. Parcel & POD photo verification
router.post(
  '/pod-verify',
  authenticate,
  authorize('DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN', 'ADMINISTRATOR', 'DISPATCHER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.verifyPodPhoto(req.body || {});
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 41. Weather & traffic delay prediction
router.post('/delay-predict', aiPublicLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.predictWeatherTrafficDelay({
      distanceKm: Number(req.body?.distanceKm || 3),
      baseEtaMin: Number(req.body?.baseEtaMin || 20),
      weatherCondition: req.body?.weatherCondition,
      hourOfDay: req.body?.hourOfDay !== undefined ? Number(req.body.hourOfDay) : undefined,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 42. Driver demand forecasting & shift suggestions
router.get(
  '/driver-shifts',
  authenticate,
  authorize('DRIVER', 'COURIER', 'DELIVERY_WORKER', 'ADMIN', 'ADMINISTRATOR'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.getDriverDemandAndShifts(String(req.query.city || 'Addis Ababa'));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 43. Customer churn prediction & targeted offers
router.get('/churn-offers', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const optedOut = req.query.optOut === 'true';
    const data = await Suite.getCustomerChurnAndOffers(req.user!.sub, optedOut);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// 44. Fake review detection
router.post(
  '/review-check',
  authenticate,
  authorize('ADMIN', 'ADMINISTRATOR', 'VENDOR', 'DISPATCHER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await Suite.detectFakeReview({
        comment: req.body?.comment || '',
        rating: Number(req.body?.rating || 5),
        verifiedPurchase: Boolean(req.body?.verifiedPurchase),
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// 45. Admin read-only data assistant
router.post('/admin-assistant', authenticate, adminOnly, aiChatLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await Suite.queryAdminDataAssistant(req.body?.question || '');
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
