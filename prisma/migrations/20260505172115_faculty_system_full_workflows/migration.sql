-- CreateEnum
CREATE TYPE "FacultyLeaveStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "FacultyContractStatus" AS ENUM ('ACTIVE', 'CLOSED', 'TERMINATED');

-- CreateTable
CREATE TABLE "faculty_leave_requests" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "FacultyLeaveStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "reviewRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_leave_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_workload_snapshots" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "facultyMasterId" TEXT,
    "semesterId" TEXT,
    "assignedHoursPerWeek" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "actualHoursPerWeek" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_workload_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_appraisals" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "reviewPeriod" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "strengths" TEXT,
    "improvements" TEXT,
    "reviewedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_appraisals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_publications" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publicationType" TEXT NOT NULL,
    "publisher" TEXT,
    "publishedOn" TIMESTAMP(3),
    "doi" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_publications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_payroll_profiles" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "baseSalary" DOUBLE PRECISION NOT NULL,
    "hra" DOUBLE PRECISION,
    "allowances" DOUBLE PRECISION,
    "deductions" DOUBLE PRECISION,
    "payrollCode" TEXT,
    "integrationMeta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_payroll_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_qualification_documents" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "certificationName" TEXT,
    "documentUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_qualification_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_availability_blocks" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_availability_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "department_hod_terms" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "termStartDate" TIMESTAMP(3) NOT NULL,
    "termEndDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "department_hod_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_transfer_history" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "fromDepartmentId" TEXT NOT NULL,
    "toDepartmentId" TEXT NOT NULL,
    "reason" TEXT,
    "transferredByUserId" TEXT NOT NULL,
    "transferredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_transfer_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faculty_relieving_records" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "relievingDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "fnfSettlementAmount" DOUBLE PRECISION,
    "fnfSettlementStatus" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faculty_relieving_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visiting_faculty_contracts" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeProfileId" TEXT NOT NULL,
    "sessionId" TEXT,
    "contractStartDate" TIMESTAMP(3) NOT NULL,
    "contractEndDate" TIMESTAMP(3) NOT NULL,
    "sessionRate" DOUBLE PRECISION NOT NULL,
    "maxSessions" INTEGER,
    "status" "FacultyContractStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visiting_faculty_contracts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visiting_faculty_payments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "sessionDate" TIMESTAMP(3) NOT NULL,
    "sessionsCount" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visiting_faculty_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "faculty_leave_requests_companyId_idx" ON "faculty_leave_requests"("companyId");

-- CreateIndex
CREATE INDEX "faculty_leave_requests_employeeProfileId_idx" ON "faculty_leave_requests"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_leave_requests_status_idx" ON "faculty_leave_requests"("status");

-- CreateIndex
CREATE INDEX "faculty_workload_snapshots_companyId_idx" ON "faculty_workload_snapshots"("companyId");

-- CreateIndex
CREATE INDEX "faculty_workload_snapshots_employeeProfileId_idx" ON "faculty_workload_snapshots"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_workload_snapshots_semesterId_idx" ON "faculty_workload_snapshots"("semesterId");

-- CreateIndex
CREATE INDEX "faculty_appraisals_companyId_idx" ON "faculty_appraisals"("companyId");

-- CreateIndex
CREATE INDEX "faculty_appraisals_employeeProfileId_idx" ON "faculty_appraisals"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_publications_companyId_idx" ON "faculty_publications"("companyId");

-- CreateIndex
CREATE INDEX "faculty_publications_employeeProfileId_idx" ON "faculty_publications"("employeeProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "faculty_payroll_profiles_employeeProfileId_key" ON "faculty_payroll_profiles"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_payroll_profiles_companyId_idx" ON "faculty_payroll_profiles"("companyId");

-- CreateIndex
CREATE INDEX "faculty_qualification_documents_companyId_idx" ON "faculty_qualification_documents"("companyId");

-- CreateIndex
CREATE INDEX "faculty_qualification_documents_employeeProfileId_idx" ON "faculty_qualification_documents"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_availability_blocks_companyId_idx" ON "faculty_availability_blocks"("companyId");

-- CreateIndex
CREATE INDEX "faculty_availability_blocks_employeeProfileId_idx" ON "faculty_availability_blocks"("employeeProfileId");

-- CreateIndex
CREATE INDEX "department_hod_terms_companyId_idx" ON "department_hod_terms"("companyId");

-- CreateIndex
CREATE INDEX "department_hod_terms_departmentId_idx" ON "department_hod_terms"("departmentId");

-- CreateIndex
CREATE INDEX "department_hod_terms_employeeProfileId_idx" ON "department_hod_terms"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_transfer_history_companyId_idx" ON "faculty_transfer_history"("companyId");

-- CreateIndex
CREATE INDEX "faculty_transfer_history_employeeProfileId_idx" ON "faculty_transfer_history"("employeeProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "faculty_relieving_records_employeeProfileId_key" ON "faculty_relieving_records"("employeeProfileId");

-- CreateIndex
CREATE INDEX "faculty_relieving_records_companyId_idx" ON "faculty_relieving_records"("companyId");

-- CreateIndex
CREATE INDEX "visiting_faculty_contracts_companyId_idx" ON "visiting_faculty_contracts"("companyId");

-- CreateIndex
CREATE INDEX "visiting_faculty_contracts_employeeProfileId_idx" ON "visiting_faculty_contracts"("employeeProfileId");

-- CreateIndex
CREATE INDEX "visiting_faculty_payments_companyId_idx" ON "visiting_faculty_payments"("companyId");

-- CreateIndex
CREATE INDEX "visiting_faculty_payments_contractId_idx" ON "visiting_faculty_payments"("contractId");
