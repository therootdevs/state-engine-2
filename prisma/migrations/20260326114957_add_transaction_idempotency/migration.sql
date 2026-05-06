/*
  Warnings:

  - A unique constraint covering the columns `[transactionId]` on the table `fee_payments` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "fee_payments_transactionId_key" ON "fee_payments"("transactionId");
