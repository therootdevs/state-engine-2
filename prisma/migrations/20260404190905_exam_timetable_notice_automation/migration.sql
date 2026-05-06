-- CreateTable
CREATE TABLE "exam_timetables" (
    "id" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "room" TEXT,
    "noticeCreated" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_timetables_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exam_timetables_companyId_idx" ON "exam_timetables"("companyId");

-- CreateIndex
CREATE INDEX "exam_timetables_examId_idx" ON "exam_timetables"("examId");

-- CreateIndex
CREATE INDEX "exam_timetables_sectionId_idx" ON "exam_timetables"("sectionId");

-- CreateIndex
CREATE INDEX "exam_timetables_scheduledAt_idx" ON "exam_timetables"("scheduledAt");

-- CreateIndex
CREATE UNIQUE INDEX "exam_timetables_examId_sectionId_key" ON "exam_timetables"("examId", "sectionId");

-- AddForeignKey
ALTER TABLE "exam_timetables" ADD CONSTRAINT "exam_timetables_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_timetables" ADD CONSTRAINT "exam_timetables_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_timetables" ADD CONSTRAINT "exam_timetables_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
