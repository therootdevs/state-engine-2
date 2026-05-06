-- AlterEnum
ALTER TYPE "AttendanceStatus" ADD VALUE 'OD';

-- AlterTable
ALTER TABLE "attendance_records" ADD COLUMN     "condonationPercent" DOUBLE PRECISION,
ADD COLUMN     "isCondoned" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isMedicalLeave" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "medicalDocumentUrl" TEXT;

-- AlterTable
ALTER TABLE "attendance_sessions" ADD COLUMN     "timetableSlotId" TEXT;

-- CreateTable
CREATE TABLE "attendance_month_freeze" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'LOCKED',
    "approvedByUserId" TEXT NOT NULL,
    "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_month_freeze_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_condonation_requests" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "requestedPercent" DOUBLE PRECISION NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "reviewRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_condonation_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_alert_dispatches" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "parentUserId" TEXT,
    "channel" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "dispatchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_alert_dispatches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "attendance_month_freeze_companyId_idx" ON "attendance_month_freeze"("companyId");

-- CreateIndex
CREATE INDEX "attendance_month_freeze_sectionId_idx" ON "attendance_month_freeze"("sectionId");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_month_freeze_companyId_sectionId_month_year_key" ON "attendance_month_freeze"("companyId", "sectionId", "month", "year");

-- CreateIndex
CREATE INDEX "attendance_condonation_requests_companyId_idx" ON "attendance_condonation_requests"("companyId");

-- CreateIndex
CREATE INDEX "attendance_condonation_requests_studentId_idx" ON "attendance_condonation_requests"("studentId");

-- CreateIndex
CREATE INDEX "attendance_condonation_requests_status_idx" ON "attendance_condonation_requests"("status");

-- CreateIndex
CREATE INDEX "attendance_alert_dispatches_companyId_idx" ON "attendance_alert_dispatches"("companyId");

-- CreateIndex
CREATE INDEX "attendance_alert_dispatches_studentId_idx" ON "attendance_alert_dispatches"("studentId");

-- CreateIndex
CREATE INDEX "attendance_alert_dispatches_status_idx" ON "attendance_alert_dispatches"("status");

-- CreateIndex
CREATE INDEX "attendance_sessions_timetableSlotId_idx" ON "attendance_sessions"("timetableSlotId");
