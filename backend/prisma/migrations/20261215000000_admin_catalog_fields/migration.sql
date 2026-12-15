-- Admin catalog management fields
ALTER TABLE "vendors" ADD COLUMN "commissionRate" DOUBLE PRECISION NOT NULL DEFAULT 15;

ALTER TABLE "products" ADD COLUMN "isModerated" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "products" ADD COLUMN "isFlagged" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "products" ADD COLUMN "flagReason" TEXT;
