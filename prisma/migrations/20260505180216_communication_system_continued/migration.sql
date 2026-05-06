-- CreateTable
CREATE TABLE "communication_dispatch_jobs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "targetUserId" TEXT,
    "templateKey" TEXT,
    "payload" JSONB,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communication_dispatch_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "category" TEXT,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3),
    "targetRole" TEXT,
    "targetDepartmentId" TEXT,
    "targetSectionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcement_read_acks" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "announcementId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcement_read_acks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "direct_message_threads" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentUserId" TEXT NOT NULL,
    "facultyUserId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "direct_message_threads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "direct_messages" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "senderUserId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "attachmentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "direct_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "communication_campaigns" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "templateKey" TEXT,
    "payload" JSONB,
    "audienceType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communication_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "communication_dispatch_jobs_companyId_idx" ON "communication_dispatch_jobs"("companyId");

-- CreateIndex
CREATE INDEX "communication_dispatch_jobs_status_scheduledAt_idx" ON "communication_dispatch_jobs"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "announcements_companyId_idx" ON "announcements"("companyId");

-- CreateIndex
CREATE INDEX "announcements_isPinned_idx" ON "announcements"("isPinned");

-- CreateIndex
CREATE INDEX "announcement_read_acks_companyId_idx" ON "announcement_read_acks"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "announcement_read_acks_announcementId_userId_key" ON "announcement_read_acks"("announcementId", "userId");

-- CreateIndex
CREATE INDEX "direct_message_threads_companyId_idx" ON "direct_message_threads"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "direct_message_threads_companyId_studentUserId_facultyUserI_key" ON "direct_message_threads"("companyId", "studentUserId", "facultyUserId");

-- CreateIndex
CREATE INDEX "direct_messages_companyId_idx" ON "direct_messages"("companyId");

-- CreateIndex
CREATE INDEX "direct_messages_threadId_idx" ON "direct_messages"("threadId");

-- CreateIndex
CREATE INDEX "communication_campaigns_companyId_idx" ON "communication_campaigns"("companyId");

-- CreateIndex
CREATE INDEX "communication_campaigns_status_idx" ON "communication_campaigns"("status");
