import { Router } from "express";
import { prisma } from "../../config/database";
import { authenticate } from "../../middlewares/authenticate";
import { AppError } from "../../middlewares/errorHandler";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: "desc" },
      include: { product: { include: { vendor: { select: { id: true, storeName: true } } } } },
    });
    res.json({ success: true, data: favorites });
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  try {
    const productId = String(req.body?.productId || "");
    if (!productId) throw new AppError(400, "productId is required");
    const fav = await prisma.favorite.upsert({
      where: { userId_productId: { userId: req.user!.sub, productId } },
      update: {},
      create: { userId: req.user!.sub, productId },
    });
    res.status(201).json({ success: true, data: fav });
  } catch (e) { next(e); }
});

router.delete("/:productId", async (req, res, next) => {
  try {
    await prisma.favorite.deleteMany({ where: { userId: req.user!.sub, productId: req.params.productId } });
    res.json({ success: true, data: { ok: true } });
  } catch (e) { next(e); }
});

export default router;
