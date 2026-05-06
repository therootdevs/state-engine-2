-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "WorkflowType" ADD VALUE 'ADMISSION';
ALTER TYPE "WorkflowType" ADD VALUE 'LEAVE_REQUEST';
ALTER TYPE "WorkflowType" ADD VALUE 'CERTIFICATE_REQUEST';
ALTER TYPE "WorkflowType" ADD VALUE 'FEE_WAIVER';
ALTER TYPE "WorkflowType" ADD VALUE 'ATTENDANCE_CORRECTION';
ALTER TYPE "WorkflowType" ADD VALUE 'DOCUMENT_VERIFICATION';
ALTER TYPE "WorkflowType" ADD VALUE 'GRADE_CORRECTION';
ALTER TYPE "WorkflowType" ADD VALUE 'TIMETABLE_CHANGE';

-- CreateTable
CREATE TABLE "workflow_definitions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" "WorkflowType" NOT NULL,
    "steps" JSONB NOT NULL,
    "slaMinutes" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_approval_tasks" (
    "id" TEXT NOT NULL,
    "workflowInstanceId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "roleName" TEXT NOT NULL,
    "approverUserId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reason" TEXT,
    "dueAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_approval_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_dead_letters" (
    "id" TEXT NOT NULL,
    "workflowInstanceId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "payload" JSONB,
    "recoveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_dead_letters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "workflow_definitions_companyId_idx" ON "workflow_definitions"("companyId");

-- CreateIndex
CREATE INDEX "workflow_definitions_type_idx" ON "workflow_definitions"("type");

-- CreateIndex
CREATE UNIQUE INDEX "workflow_definitions_companyId_type_isActive_key" ON "workflow_definitions"("companyId", "type", "isActive");

-- CreateIndex
CREATE INDEX "workflow_approval_tasks_workflowInstanceId_idx" ON "workflow_approval_tasks"("workflowInstanceId");

-- CreateIndex
CREATE INDEX "workflow_approval_tasks_companyId_idx" ON "workflow_approval_tasks"("companyId");

-- CreateIndex
CREATE INDEX "workflow_approval_tasks_status_idx" ON "workflow_approval_tasks"("status");

-- CreateIndex
CREATE INDEX "workflow_approval_tasks_approverUserId_idx" ON "workflow_approval_tasks"("approverUserId");

-- CreateIndex
CREATE INDEX "workflow_dead_letters_workflowInstanceId_idx" ON "workflow_dead_letters"("workflowInstanceId");

-- CreateIndex
CREATE INDEX "workflow_dead_letters_companyId_idx" ON "workflow_dead_letters"("companyId");

-- AddForeignKey
ALTER TABLE "workflow_definitions" ADD CONSTRAINT "workflow_definitions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_approval_tasks" ADD CONSTRAINT "workflow_approval_tasks_workflowInstanceId_fkey" FOREIGN KEY ("workflowInstanceId") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;
