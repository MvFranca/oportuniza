-- AlterTable
ALTER TABLE "Job" ADD COLUMN "fieldArea" TEXT NOT NULL DEFAULT 'outro';

-- CreateIndex
CREATE INDEX "Job_location_idx" ON "Job"("location");

-- CreateIndex
CREATE INDEX "Job_fieldArea_idx" ON "Job"("fieldArea");

-- CreateIndex
CREATE INDEX "Job_createdAt_idx" ON "Job"("createdAt");

-- CreateIndex
CREATE INDEX "Job_companyId_idx" ON "Job"("companyId");

-- CreateIndex
CREATE INDEX "JobCriterion_criterionId_idx" ON "JobCriterion"("criterionId");
