-- AlterTable
ALTER TABLE "faculty_master"
ADD COLUMN "employeeProfileId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "faculty_master_employeeProfileId_key" ON "faculty_master"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_master_employeeProfileId_idx" ON "faculty_master"("employeeProfileId");

-- AddForeignKey
ALTER TABLE "faculty_master"
ADD CONSTRAINT "faculty_master_employeeProfileId_fkey"
FOREIGN KEY ("employeeProfileId") REFERENCES "employee_profiles"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
