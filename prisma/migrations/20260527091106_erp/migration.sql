DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PortalType') THEN
    CREATE TYPE "PortalType" AS ENUM ('STATE', 'CENTRAL', 'PRIVATE');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DocumentType') THEN
    CREATE TYPE "DocumentType" AS ENUM ('CASTE', 'DOMICILE', 'INCOME', 'AADHAAR');
  END IF;
END $$;

ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'DOCUMENT_VERIFIED';

ALTER TABLE "student_profiles"
  ADD COLUMN IF NOT EXISTS "hasCasteCertificate" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasIncomeCertificate" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasDomicileCertificate" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "hasAadhaarCard" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "casteCertificateUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "incomeCertificateUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "domicileCertificateUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "aadhaarCardUrl" TEXT;

CREATE TABLE IF NOT EXISTS "scholarship_portals" (
  "id" TEXT NOT NULL,
  "state" TEXT,
  "name" TEXT NOT NULL,
  "portalUrl" TEXT NOT NULL,
  "portalType" "PortalType" NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "scholarship_portals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "scholarships" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "eligibleCategory" "StudentCategory",
  "maxFamilyIncome" INTEGER,
  "requiresDomicile" BOOLEAN NOT NULL DEFAULT true,
  "requiresCasteCertificate" BOOLEAN NOT NULL DEFAULT false,
  "minimumPercentage" DOUBLE PRECISION,
  "eligibleGender" TEXT,
  "eligibleState" TEXT,
  "eligibleStudyYear" "StudyYear",
  "eligibleProgramId" TEXT,
  "requiresIncomeCertificate" BOOLEAN NOT NULL DEFAULT true,
  "requiresAadhaar" BOOLEAN NOT NULL DEFAULT true,
  "priority" INTEGER NOT NULL DEFAULT 1,
  "portalId" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "scholarships_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "scholarships_portalId_fkey" FOREIGN KEY ("portalId") REFERENCES "scholarship_portals"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "scholarship_portals_state_idx" ON "scholarship_portals"("state");
CREATE INDEX IF NOT EXISTS "scholarship_portals_portalType_idx" ON "scholarship_portals"("portalType");
CREATE INDEX IF NOT EXISTS "scholarship_portals_isActive_idx" ON "scholarship_portals"("isActive");
CREATE INDEX IF NOT EXISTS "scholarships_eligibleCategory_idx" ON "scholarships"("eligibleCategory");
CREATE INDEX IF NOT EXISTS "scholarships_portalId_idx" ON "scholarships"("portalId");
CREATE INDEX IF NOT EXISTS "scholarships_isActive_idx" ON "scholarships"("isActive");

-- RenameIndex
ALTER INDEX "identity_sequences_companyId_identityType_scopeKey_periodKey_ke" RENAME TO "identity_sequences_companyId_identityType_scopeKey_periodKe_key";
