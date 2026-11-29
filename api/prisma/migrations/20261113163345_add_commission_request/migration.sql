-- CreateEnum
CREATE TYPE "CommissionRequestStatus" AS ENUM ('Pending', 'Approved', 'Rejected');

-- CreateTable
CREATE TABLE "commission_requests" (
    "id" UUID NOT NULL,
    "dealId" UUID NOT NULL,
    "propertyId" UUID NOT NULL,
    "agentId" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "percentage" DOUBLE PRECISION NOT NULL,
    "status" "CommissionRequestStatus" NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" UUID,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" UUID,

    CONSTRAINT "commission_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "commission_requests_dealId_key" ON "commission_requests"("dealId");

-- CreateIndex
CREATE INDEX "commission_requests_agentId_idx" ON "commission_requests"("agentId");

-- CreateIndex
CREATE INDEX "commission_requests_propertyId_idx" ON "commission_requests"("propertyId");

-- CreateIndex
CREATE INDEX "commission_requests_status_idx" ON "commission_requests"("status");

-- AddForeignKey
ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "Deal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_requests" ADD CONSTRAINT "commission_requests_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
