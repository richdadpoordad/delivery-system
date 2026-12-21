import { Router } from "express";
import { prisma } from "../../config/database";
import { authenticate } from "../../middlewares/authenticate";

const router = Router();
router.use(authenticate);

async function ensureWallet(userId: string) {
  return prisma.wallet.upsert({ where: { userId }, update: {}, create: { userId, balance: 0, currency: "ETB" } });
}

router.get("/me", async (req, res, next) => {
  try {
    const wallet = await ensureWallet(req.user!.sub);
    const tx = await prisma.walletTransaction.findMany({ where: { walletId: wallet.id }, orderBy: { createdAt: "desc" }, take: 50 });
    res.json({ success: true, data: { wallet, transactions: tx } });
  } catch (e) { next(e); }
});

export default router;
