-- CreateTable
CREATE TABLE "section_subjects" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "section_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "section_subjects_companyId_idx" ON "section_subjects"("companyId");

-- CreateIndex
CREATE INDEX "section_subjects_sectionId_idx" ON "section_subjects"("sectionId");

-- CreateIndex
CREATE INDEX "section_subjects_subjectId_idx" ON "section_subjects"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "section_subjects_sectionId_subjectId_key" ON "section_subjects"("sectionId", "subjectId");

-- AddForeignKey
ALTER TABLE "section_subjects" ADD CONSTRAINT "section_subjects_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_subjects" ADD CONSTRAINT "section_subjects_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_subjects" ADD CONSTRAINT "section_subjects_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
