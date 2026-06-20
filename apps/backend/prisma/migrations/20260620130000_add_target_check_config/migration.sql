-- AlterTable
ALTER TABLE "targets" ADD COLUMN "checkIntervalSeconds" INTEGER;
ALTER TABLE "targets" ADD COLUMN "expectedStatusMin" INTEGER;
ALTER TABLE "targets" ADD COLUMN "expectedStatusMax" INTEGER;
ALTER TABLE "targets" ADD COLUMN "bodyKeyword" TEXT;
ALTER TABLE "targets" ADD COLUMN "lastCheckedAt" TIMESTAMP(3);
