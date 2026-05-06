-- AlterTable
ALTER TABLE "academic_sessions" ADD COLUMN     "academicYearId" TEXT,
ADD COLUMN     "semesterId" TEXT;

-- AlterTable
ALTER TABLE "lms_materials" ADD COLUMN     "subjectId" TEXT;

-- CreateIndex
CREATE INDEX "academic_sessions_academicYearId_idx" ON "academic_sessions"("academicYearId");

-- CreateIndex
CREATE INDEX "academic_sessions_semesterId_idx" ON "academic_sessions"("semesterId");

-- CreateIndex
CREATE INDEX "lms_materials_subjectId_idx" ON "lms_materials"("subjectId");

-- AddForeignKey
ALTER TABLE "lms_materials" ADD CONSTRAINT "lms_materials_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "academic_sessions" ADD CONSTRAINT "academic_sessions_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "academic_sessions" ADD CONSTRAINT "academic_sessions_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "semesters"("id") ON DELETE SET NULL ON UPDATE CASCADE;
