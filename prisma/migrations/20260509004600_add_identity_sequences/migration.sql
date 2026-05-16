-- CreateTable
CREATE TABLE "identity_sequences" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "identityType" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "currentValue" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "identity_sequences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "identity_sequences_companyId_identityType_idx" ON "identity_sequences"("companyId", "identityType");

-- CreateIndex
CREATE UNIQUE INDEX "identity_sequences_companyId_identityType_scopeKey_periodKey_key" ON "identity_sequences"("companyId", "identityType", "scopeKey", "periodKey");

-- AddForeignKey
ALTER TABLE "identity_sequences" ADD CONSTRAINT "identity_sequences_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

