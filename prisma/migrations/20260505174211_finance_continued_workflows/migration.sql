-- AlterTable
ALTER TABLE "fee_components" ADD COLUMN     "gstRate" DOUBLE PRECISION,
ADD COLUMN     "isGstApplicable" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "finance_scholarship_disbursements" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "schemeType" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'LEDGER_CREDIT',
    "demandId" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_scholarship_disbursements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_waiver_requests" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "invoiceId" TEXT,
    "requestedAmount" DOUBLE PRECISION NOT NULL,
    "reason" TEXT NOT NULL,
    "documentUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "approverLevel" TEXT,
    "approvedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_waiver_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_refunds" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "paymentId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "reasonType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "receiptNo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_refunds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_gateway_events" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "gateway" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_gateway_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_receipt_sequence_config" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "financialYear" TEXT NOT NULL,
    "prefix" TEXT,
    "suffix" TEXT,
    "nextNumber" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_receipt_sequence_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_ledger_heads" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_ledger_heads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_bank_reconciliation_entries" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "statementDate" TIMESTAMP(3) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "transactionRef" TEXT,
    "matchedPaymentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'UNMATCHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_bank_reconciliation_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finance_auto_penalty_rules" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "graceDays" INTEGER NOT NULL DEFAULT 0,
    "penaltyPerDay" DOUBLE PRECISION NOT NULL,
    "maxPenalty" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_auto_penalty_rules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "finance_scholarship_disbursements_companyId_idx" ON "finance_scholarship_disbursements"("companyId");

-- CreateIndex
CREATE INDEX "finance_scholarship_disbursements_studentId_idx" ON "finance_scholarship_disbursements"("studentId");

-- CreateIndex
CREATE INDEX "finance_waiver_requests_companyId_idx" ON "finance_waiver_requests"("companyId");

-- CreateIndex
CREATE INDEX "finance_waiver_requests_studentId_idx" ON "finance_waiver_requests"("studentId");

-- CreateIndex
CREATE INDEX "finance_waiver_requests_status_idx" ON "finance_waiver_requests"("status");

-- CreateIndex
CREATE INDEX "finance_refunds_companyId_idx" ON "finance_refunds"("companyId");

-- CreateIndex
CREATE INDEX "finance_refunds_studentId_idx" ON "finance_refunds"("studentId");

-- CreateIndex
CREATE INDEX "finance_gateway_events_companyId_idx" ON "finance_gateway_events"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "finance_gateway_events_companyId_gateway_transactionId_key" ON "finance_gateway_events"("companyId", "gateway", "transactionId");

-- CreateIndex
CREATE INDEX "finance_receipt_sequence_config_companyId_idx" ON "finance_receipt_sequence_config"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "finance_receipt_sequence_config_companyId_financialYear_key" ON "finance_receipt_sequence_config"("companyId", "financialYear");

-- CreateIndex
CREATE INDEX "finance_ledger_heads_companyId_idx" ON "finance_ledger_heads"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "finance_ledger_heads_companyId_code_key" ON "finance_ledger_heads"("companyId", "code");

-- CreateIndex
CREATE INDEX "finance_bank_reconciliation_entries_companyId_idx" ON "finance_bank_reconciliation_entries"("companyId");

-- CreateIndex
CREATE INDEX "finance_bank_reconciliation_entries_status_idx" ON "finance_bank_reconciliation_entries"("status");

-- CreateIndex
CREATE INDEX "finance_auto_penalty_rules_companyId_idx" ON "finance_auto_penalty_rules"("companyId");
