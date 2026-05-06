-- CreateEnum
CREATE TYPE "AdmissionRoute" AS ENUM ('FIRST_YEAR', 'DSE');

-- CreateEnum
CREATE TYPE "StudyYear" AS ENUM ('FIRST', 'SECOND', 'THIRD', 'FINAL');

-- AlterTable
ALTER TABLE "student_profiles" ADD COLUMN     "admissionRoute" "AdmissionRoute" NOT NULL DEFAULT 'FIRST_YEAR',
ADD COLUMN     "departmentId" TEXT,
ADD COLUMN     "studyYear" "StudyYear" NOT NULL DEFAULT 'FIRST';

-- CreateIndex
CREATE INDEX "student_profiles_departmentId_idx" ON "student_profiles"("departmentId");

-- CreateIndex
CREATE INDEX "student_profiles_admissionRoute_idx" ON "student_profiles"("admissionRoute");

-- CreateIndex
CREATE INDEX "student_profiles_studyYear_idx" ON "student_profiles"("studyYear");

-- AddForeignKey
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
