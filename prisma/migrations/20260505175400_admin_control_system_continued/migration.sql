-- CreateTable
CREATE TABLE "institute_settings" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "instituteName" TEXT,
    "accreditationBody" TEXT,
    "naacGrade" TEXT,
    "affiliationDetails" TEXT,
    "academicCalendarType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "institute_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "smtpHost" TEXT,
    "smtpPort" INTEGER,
    "smtpUser" TEXT,
    "smtpPassword" TEXT,
    "smsGatewayApiKey" TEXT,
    "storagePath" TEXT,
    "timezone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_trigger_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_trigger_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_sessions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "revokedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_otp_challenges" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "otpCode" TEXT NOT NULL,
    "purpose" TEXT NOT NULL DEFAULT 'LOGIN_2FA',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_otp_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_user_security_settings" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_user_security_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_delegations" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "delegatorUserId" TEXT NOT NULL,
    "delegateUserId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "approval_delegations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_ip_allowlist" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "cidrOrIp" TEXT NOT NULL,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_ip_allowlist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "institute_settings_companyId_key" ON "institute_settings"("companyId");

-- CreateIndex
CREATE INDEX "institute_settings_companyId_idx" ON "institute_settings"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "system_configs_companyId_key" ON "system_configs"("companyId");

-- CreateIndex
CREATE INDEX "system_configs_companyId_idx" ON "system_configs"("companyId");

-- CreateIndex
CREATE INDEX "notification_trigger_configs_companyId_idx" ON "notification_trigger_configs"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "notification_trigger_configs_companyId_eventKey_key" ON "notification_trigger_configs"("companyId", "eventKey");

-- CreateIndex
CREATE INDEX "admin_sessions_companyId_idx" ON "admin_sessions"("companyId");

-- CreateIndex
CREATE INDEX "admin_sessions_userId_idx" ON "admin_sessions"("userId");

-- CreateIndex
CREATE INDEX "admin_sessions_isActive_idx" ON "admin_sessions"("isActive");

-- CreateIndex
CREATE INDEX "admin_otp_challenges_companyId_idx" ON "admin_otp_challenges"("companyId");

-- CreateIndex
CREATE INDEX "admin_otp_challenges_userId_idx" ON "admin_otp_challenges"("userId");

-- CreateIndex
CREATE INDEX "admin_otp_challenges_expiresAt_idx" ON "admin_otp_challenges"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "admin_user_security_settings_userId_key" ON "admin_user_security_settings"("userId");

-- CreateIndex
CREATE INDEX "admin_user_security_settings_companyId_idx" ON "admin_user_security_settings"("companyId");

-- CreateIndex
CREATE INDEX "approval_delegations_companyId_idx" ON "approval_delegations"("companyId");

-- CreateIndex
CREATE INDEX "approval_delegations_delegatorUserId_idx" ON "approval_delegations"("delegatorUserId");

-- CreateIndex
CREATE INDEX "approval_delegations_delegateUserId_idx" ON "approval_delegations"("delegateUserId");

-- CreateIndex
CREATE INDEX "admin_ip_allowlist_companyId_idx" ON "admin_ip_allowlist"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_ip_allowlist_companyId_cidrOrIp_key" ON "admin_ip_allowlist"("companyId", "cidrOrIp");
