/*
  Warnings:

  - Made the column `embedding` on table `product_embeddings` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "ai_admin_commands" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_analytics_cache" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_error_recoveries" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_fraud_detections" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_predictive_alerts" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_query_optimizations" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_scaling_events" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_system_alerts" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_system_monitors" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "product_embeddings" ALTER COLUMN "embedding" SET NOT NULL;

-- CreateTable
CREATE TABLE "payment_screenshots" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "screenshotUrl" TEXT NOT NULL,
    "paymentMethod" "PaymentMethod" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_screenshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "payment_screenshots_orderId_idx" ON "payment_screenshots"("orderId");

-- CreateIndex
CREATE INDEX "payment_screenshots_userId_idx" ON "payment_screenshots"("userId");

-- CreateIndex
CREATE INDEX "payment_screenshots_isVerified_idx" ON "payment_screenshots"("isVerified");

-- CreateIndex
CREATE INDEX "payment_screenshots_createdAt_idx" ON "payment_screenshots"("createdAt");

-- AddForeignKey
ALTER TABLE "payment_screenshots" ADD CONSTRAINT "payment_screenshots_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
