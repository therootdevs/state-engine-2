-- CreateEnum
CREATE TYPE "WorkflowType" AS ENUM ('ENROLLMENT', 'PAYMENT', 'EXAM', 'ATTENDANCE');

-- CreateEnum
CREATE TYPE "WorkflowState" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'PROCESSING', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "workflow_instances" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" "WorkflowType" NOT NULL,
    "state" "WorkflowState" NOT NULL DEFAULT 'PENDING',
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "initiatedByUserId" TEXT NOT NULL,
    "completedByUserId" TEXT,
    "completedAt" TIMESTAMP(3),
    "data" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workflow_instances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflow_transitions" (
    "id" TEXT NOT NULL,
    "workflowInstanceId" TEXT NOT NULL,
    "fromState" "WorkflowState",
    "toState" "WorkflowState" NOT NULL,
    "reason" TEXT,
    "performedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workflow_transitions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "workflow_instances_companyId_idx" ON "workflow_instances"("companyId");

-- CreateIndex
CREATE INDEX "workflow_instances_type_idx" ON "workflow_instances"("type");

-- CreateIndex
CREATE INDEX "workflow_instances_state_idx" ON "workflow_instances"("state");

-- CreateIndex
CREATE INDEX "workflow_instances_entityType_entityId_idx" ON "workflow_instances"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "workflow_transitions_workflowInstanceId_idx" ON "workflow_transitions"("workflowInstanceId");

-- CreateIndex
CREATE INDEX "workflow_transitions_createdAt_idx" ON "workflow_transitions"("createdAt");

-- AddForeignKey
ALTER TABLE "workflow_instances" ADD CONSTRAINT "workflow_instances_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workflow_transitions" ADD CONSTRAINT "workflow_transitions_workflowInstanceId_fkey" FOREIGN KEY ("workflowInstanceId") REFERENCES "workflow_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE;
