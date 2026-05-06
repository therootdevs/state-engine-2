-- CreateEnum
CREATE TYPE "ReceiptLogAction" AS ENUM ('GENERATED', 'DOWNLOADED');

-- CreateEnum
CREATE TYPE "ReceiptCopyType" AS ENUM ('COLLEGE', 'STUDENT', 'BOTH');

-- CreateTable
CREATE TABLE "finance_receipts" (
    "id" TEXT NOT NULL,
    "receiptNo" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "action" "ReceiptLogAction" NOT NULL,
    "copyType" "ReceiptCopyType" NOT NULL DEFAULT 'BOTH',
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "transactionId" TEXT,
    "financialYear" TEXT NOT NULL,
    "createdByUserId" TEXT,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_receipts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "finance_receipts_companyId_idx" ON "finance_receipts"("companyId");

-- CreateIndex
CREATE INDEX "finance_receipts_paymentId_idx" ON "finance_receipts"("paymentId");

-- CreateIndex
CREATE INDEX "finance_receipts_studentId_idx" ON "finance_receipts"("studentId");

-- CreateIndex
CREATE INDEX "finance_receipts_financialYear_idx" ON "finance_receipts"("financialYear");

-- CreateIndex
CREATE INDEX "finance_receipts_action_idx" ON "finance_receipts"("action");

-- AddForeignKey
ALTER TABLE "finance_receipts" ADD CONSTRAINT "finance_receipts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finance_receipts" ADD CONSTRAINT "finance_receipts_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finance_receipts" ADD CONSTRAINT "finance_receipts_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "fee_payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
