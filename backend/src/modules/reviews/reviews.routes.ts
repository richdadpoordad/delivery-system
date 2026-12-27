import { Router } from "express";
import { prisma } from "../../config/database";
import { authenticate } from "../../middlewares/authenticate";
import { AppError } from "../../middlewares/errorHandler";

const router = Router();
router.use(authenticate);

router.get("/mine", async (req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { customerId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      include: { order: { select: { id: true, placedAt: true, vendor: { select: { storeName: true } } } } },
    });
    res.json({ success: true, data: reviews });
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  try {
    const orderId = String(req.body?.orderId || "");
    const rating = Math.max(1, Math.min(5, Number(req.body?.rating || 0)));
    const comment = String(req.body?.comment || "").trim().slice(0, 1000);
    if (!orderId) throw new AppError(400, "orderId is required");
    if (!rating) throw new AppError(400, "rating is required");

    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { vendor: true } });
    if (!order) throw new AppError(404, "Order not found");
    if (order.customerId !== req.user!.sub) throw new AppError(403, "Forbidden");
    if (String(order.status) !== "DELIVERED") throw new AppError(400, "Only delivered orders can be reviewed");

    const review = await prisma.review.upsert({
      where: { orderId },
      update: { rating, comment },
      create: { orderId, customerId: req.user!.sub, vendorId: order.vendorId, rating, comment },
    });

    // update vendor aggregate (best effort)
    const agg = await prisma.review.aggregate({ where: { vendorId: order.vendorId, isPublished: true }, _avg: { rating: true }, _count: { rating: true } });
    await prisma.vendor.update({ where: { id: order.vendorId }, data: { rating: agg._avg.rating || 0, reviewCount: agg._count.rating || 0 } }).catch(() => undefined);

    if (rating <= 2) {
      import("../automation/automation.engine")
        .then(({ emitAutomationEvent }) =>
          emitAutomationEvent("review.low_rating_or_complaint", {
            orderId,
            reviewId: review.id,
            customerId: req.user!.sub,
            vendorId: order.vendorId,
            rating,
            comment,
          }),
        )
        .catch(() => undefined);
    }

    res.status(201).json({ success: true, data: review });
  } catch (e) { next(e); }
});

export default router;
