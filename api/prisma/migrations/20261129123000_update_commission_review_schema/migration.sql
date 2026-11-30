-- AlterEnum
BEGIN;
CREATE TYPE "CommissionRequestStatus_new" AS ENUM ('Active', 'Approved', 'Rejected');
ALTER TABLE "public"."commission_requests" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "commission_requests" ALTER COLUMN "status" TYPE "CommissionRequestStatus_new" USING (
  CASE 
    WHEN "status"::text = 'Pending' THEN 'Active'
    ELSE "status"::text
  END::"CommissionRequestStatus_new"
);
ALTER TYPE "CommissionRequestStatus" RENAME TO "CommissionRequestStatus_old";
ALTER TYPE "CommissionRequestStatus_new" RENAME TO "CommissionRequestStatus";
DROP TYPE "public"."CommissionRequestStatus_old";
ALTER TABLE "commission_requests" ALTER COLUMN "status" SET DEFAULT 'Active';
COMMIT;

-- DropIndex
DROP INDEX IF EXISTS "commission_requests_dealId_key";

-- AlterTable
ALTER TABLE "commission_requests" ADD COLUMN IF NOT EXISTS "rejectionComment" TEXT,
ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "reviewedById" UUID,
ALTER COLUMN "status" SET DEFAULT 'Active';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "commission_requests_dealId_idx" ON "commission_requests"("dealId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "commission_requests_propertyId_status_idx" ON "commission_requests"("propertyId", "status");

-- AddForeignKey
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'commission_requests_reviewedById_fkey'
  ) THEN
    ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
