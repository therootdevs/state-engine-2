/*
  Warnings:

  - A unique constraint covering the columns `[companyId,aadhaarNumber]` on the table `student_profiles` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "StudentLifecycleStatus" AS ENUM ('ACTIVE', 'DEFERRED', 'RUSTICATED', 'DROPPED_OUT', 'ALUMNI');

-- CreateEnum
CREATE TYPE "ChangeRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "IdCardActionType" AS ENUM ('REVOKE', 'REPRINT_REQUEST');

-- CreateEnum
CREATE TYPE "GrievanceStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CounsellingRoundStatus" AS ENUM ('DRAFT', 'OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "SeatAllotmentStatus" AS ENUM ('ALLOTTED', 'ACCEPTED', 'REJECTED', 'RELEASED', 'WAITLISTED');

-- CreateEnum
CREATE TYPE "AdmissionPaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUND_PENDING', 'REFUNDED');

-- AlterEnum
ALTER TYPE "AdmissionApplicationStatus" ADD VALUE 'WITHDRAWN';

-- AlterTable
ALTER TABLE "admission_applications" ADD COLUMN     "academicSessionId" TEXT,
ADD COLUMN     "admissionPaymentStatus" "AdmissionPaymentStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "customFormData" JSONB,
ADD COLUMN     "entranceExamScore" DOUBLE PRECISION,
ADD COLUMN     "meritRank" INTEGER,
ADD COLUMN     "offerLetterIssuedAt" TIMESTAMP(3),
ADD COLUMN     "offerLetterUrl" TEXT,
ADD COLUMN     "scholarshipEligible" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "scholarshipPercent" DOUBLE PRECISION,
ADD COLUMN     "sourceTag" TEXT,
ADD COLUMN     "withdrawalReason" TEXT,
ADD COLUMN     "withdrawnAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "student_profiles" ADD COLUMN     "aadhaarNumber" TEXT,
ADD COLUMN     "accommodationNotes" TEXT,
ADD COLUMN     "addressCity" TEXT,
ADD COLUMN     "addressCountry" TEXT,
ADD COLUMN     "addressDistrict" TEXT,
ADD COLUMN     "addressLine1" TEXT,
ADD COLUMN     "addressLine2" TEXT,
ADD COLUMN     "addressPincode" TEXT,
ADD COLUMN     "addressState" TEXT,
ADD COLUMN     "alumniConvertedAt" TIMESTAMP(3),
ADD COLUMN     "annualFamilyIncome" INTEGER,
ADD COLUMN     "bankAccountHolderName" TEXT,
ADD COLUMN     "bankAccountNumber" TEXT,
ADD COLUMN     "bankBranch" TEXT,
ADD COLUMN     "bankIfscCode" TEXT,
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "biometricExternalId" TEXT,
ADD COLUMN     "bloodGroup" TEXT,
ADD COLUMN     "currentAddressCity" TEXT,
ADD COLUMN     "currentAddressCountry" TEXT,
ADD COLUMN     "currentAddressDistrict" TEXT,
ADD COLUMN     "currentAddressLine1" TEXT,
ADD COLUMN     "currentAddressLine2" TEXT,
ADD COLUMN     "currentAddressPincode" TEXT,
ADD COLUMN     "currentAddressState" TEXT,
ADD COLUMN     "diplomaBoard" TEXT,
ADD COLUMN     "diplomaInstitute" TEXT,
ADD COLUMN     "diplomaPassingYear" INTEGER,
ADD COLUMN     "diplomaPercentage" DOUBLE PRECISION,
ADD COLUMN     "disabilityDetails" TEXT,
ADD COLUMN     "domicileState" TEXT,
ADD COLUMN     "emergencyContactName" TEXT,
ADD COLUMN     "emergencyContactPhone" TEXT,
ADD COLUMN     "fatherName" TEXT,
ADD COLUMN     "guardianName" TEXT,
ADD COLUMN     "guardianPhone" TEXT,
ADD COLUMN     "hasDisability" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lifecycleStatus" "StudentLifecycleStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "motherName" TEXT,
ADD COLUMN     "nationality" TEXT,
ADD COLUMN     "permanentAddressCity" TEXT,
ADD COLUMN     "permanentAddressCountry" TEXT,
ADD COLUMN     "permanentAddressDistrict" TEXT,
ADD COLUMN     "permanentAddressLine1" TEXT,
ADD COLUMN     "permanentAddressLine2" TEXT,
ADD COLUMN     "permanentAddressPincode" TEXT,
ADD COLUMN     "permanentAddressState" TEXT,
ADD COLUMN     "photoDocumentId" TEXT,
ADD COLUMN     "previousSchoolName" TEXT,
ADD COLUMN     "qrAccessCode" TEXT,
ADD COLUMN     "tenthBoard" TEXT,
ADD COLUMN     "tenthPassingYear" INTEGER,
ADD COLUMN     "tenthPercentage" DOUBLE PRECISION,
ADD COLUMN     "twelfthBoard" TEXT,
ADD COLUMN     "twelfthPassingYear" INTEGER,
ADD COLUMN     "twelfthPercentage" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "student_transfer_history" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "fromBranchId" TEXT,
    "fromDepartmentId" TEXT,
    "toBranchId" TEXT NOT NULL,
    "toDepartmentId" TEXT,
    "reason" TEXT,
    "transferredByUserId" TEXT NOT NULL,
    "transferredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_transfer_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_deferments" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "expectedReturnDate" TIMESTAMP(3),
    "reason" TEXT NOT NULL,
    "approvedByUserId" TEXT,
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_deferments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_readmission_requests" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "previousStatus" "StudentLifecycleStatus" NOT NULL,
    "requestedStatus" "StudentLifecycleStatus" NOT NULL DEFAULT 'ACTIVE',
    "reason" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "reviewedByUserId" TEXT,
    "status" "ChangeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedAt" TIMESTAMP(3),
    "reviewRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_readmission_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_alumni" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "graduationDate" TIMESTAMP(3) NOT NULL,
    "degreeAwarded" TEXT,
    "currentOrganization" TEXT,
    "portalEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_alumni_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_id_card_action_logs" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "idCardRecordId" TEXT,
    "actionType" "IdCardActionType" NOT NULL,
    "reason" TEXT,
    "requestedByUserId" TEXT NOT NULL,
    "approvedByUserId" TEXT,
    "status" "ChangeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_id_card_action_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_sibling_links" (
    "id" TEXT NOT NULL,
    "primaryStudentId" TEXT NOT NULL,
    "siblingStudentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "relationType" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_sibling_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_health_records" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "bloodGroup" TEXT,
    "allergies" TEXT,
    "chronicConditions" TEXT,
    "medications" TEXT,
    "physicianName" TEXT,
    "physicianPhone" TEXT,
    "emergencyNotes" TEXT,
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_health_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_address_change_requests" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "targetAddressType" TEXT NOT NULL,
    "newAddress" JSONB NOT NULL,
    "status" "ChangeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_address_change_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_profile_update_requests" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "requestedChanges" JSONB NOT NULL,
    "status" "ChangeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_profile_update_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_grievances" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "GrievanceStatus" NOT NULL DEFAULT 'OPEN',
    "submittedByUserId" TEXT NOT NULL,
    "assignedToUserId" TEXT,
    "resolutionNotes" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_grievances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_form_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "branchId" TEXT,
    "departmentId" TEXT,
    "admissionRoute" "AdmissionRoute",
    "fieldsConfig" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_form_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_seat_matrix" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "departmentId" TEXT,
    "admissionRoute" "AdmissionRoute" NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "totalSeats" INTEGER NOT NULL,
    "filledSeats" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_seat_matrix_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_counselling_rounds" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "roundNumber" INTEGER NOT NULL,
    "status" "CounsellingRoundStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_counselling_rounds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_seat_allotments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "counsellingRoundId" TEXT NOT NULL,
    "seatMatrixId" TEXT NOT NULL,
    "status" "SeatAllotmentStatus" NOT NULL DEFAULT 'ALLOTTED',
    "waitlistNumber" INTEGER,
    "allotmentRank" INTEGER,
    "releasedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_seat_allotments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_payments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "AdmissionPaymentStatus" NOT NULL DEFAULT 'PAID',
    "transactionRef" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_communications" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "stage" "AdmissionApplicationStatus" NOT NULL,
    "recipient" TEXT,
    "subject" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_communications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_transfer_history_companyId_idx" ON "student_transfer_history"("companyId");

-- CreateIndex
CREATE INDEX "student_transfer_history_studentId_idx" ON "student_transfer_history"("studentId");

-- CreateIndex
CREATE INDEX "student_deferments_companyId_idx" ON "student_deferments"("companyId");

-- CreateIndex
CREATE INDEX "student_deferments_studentId_idx" ON "student_deferments"("studentId");

-- CreateIndex
CREATE INDEX "student_readmission_requests_companyId_idx" ON "student_readmission_requests"("companyId");

-- CreateIndex
CREATE INDEX "student_readmission_requests_studentId_idx" ON "student_readmission_requests"("studentId");

-- CreateIndex
CREATE INDEX "student_readmission_requests_status_idx" ON "student_readmission_requests"("status");

-- CreateIndex
CREATE UNIQUE INDEX "student_alumni_studentId_key" ON "student_alumni"("studentId");

-- CreateIndex
CREATE INDEX "student_alumni_companyId_idx" ON "student_alumni"("companyId");

-- CreateIndex
CREATE INDEX "student_id_card_action_logs_companyId_idx" ON "student_id_card_action_logs"("companyId");

-- CreateIndex
CREATE INDEX "student_id_card_action_logs_studentId_idx" ON "student_id_card_action_logs"("studentId");

-- CreateIndex
CREATE INDEX "student_id_card_action_logs_status_idx" ON "student_id_card_action_logs"("status");

-- CreateIndex
CREATE INDEX "student_sibling_links_companyId_idx" ON "student_sibling_links"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "student_sibling_links_primaryStudentId_siblingStudentId_key" ON "student_sibling_links"("primaryStudentId", "siblingStudentId");

-- CreateIndex
CREATE INDEX "student_health_records_companyId_idx" ON "student_health_records"("companyId");

-- CreateIndex
CREATE INDEX "student_health_records_studentId_idx" ON "student_health_records"("studentId");

-- CreateIndex
CREATE INDEX "student_address_change_requests_companyId_idx" ON "student_address_change_requests"("companyId");

-- CreateIndex
CREATE INDEX "student_address_change_requests_studentId_idx" ON "student_address_change_requests"("studentId");

-- CreateIndex
CREATE INDEX "student_address_change_requests_status_idx" ON "student_address_change_requests"("status");

-- CreateIndex
CREATE INDEX "student_profile_update_requests_companyId_idx" ON "student_profile_update_requests"("companyId");

-- CreateIndex
CREATE INDEX "student_profile_update_requests_studentId_idx" ON "student_profile_update_requests"("studentId");

-- CreateIndex
CREATE INDEX "student_profile_update_requests_status_idx" ON "student_profile_update_requests"("status");

-- CreateIndex
CREATE INDEX "student_grievances_companyId_idx" ON "student_grievances"("companyId");

-- CreateIndex
CREATE INDEX "student_grievances_studentId_idx" ON "student_grievances"("studentId");

-- CreateIndex
CREATE INDEX "student_grievances_status_idx" ON "student_grievances"("status");

-- CreateIndex
CREATE INDEX "admission_form_templates_companyId_idx" ON "admission_form_templates"("companyId");

-- CreateIndex
CREATE INDEX "admission_form_templates_branchId_idx" ON "admission_form_templates"("branchId");

-- CreateIndex
CREATE INDEX "admission_form_templates_departmentId_idx" ON "admission_form_templates"("departmentId");

-- CreateIndex
CREATE INDEX "admission_seat_matrix_companyId_idx" ON "admission_seat_matrix"("companyId");

-- CreateIndex
CREATE INDEX "admission_seat_matrix_academicSessionId_idx" ON "admission_seat_matrix"("academicSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "admission_seat_matrix_companyId_branchId_departmentId_admis_key" ON "admission_seat_matrix"("companyId", "branchId", "departmentId", "admissionRoute", "academicSessionId");

-- CreateIndex
CREATE INDEX "admission_counselling_rounds_companyId_idx" ON "admission_counselling_rounds"("companyId");

-- CreateIndex
CREATE INDEX "admission_counselling_rounds_academicSessionId_idx" ON "admission_counselling_rounds"("academicSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "admission_counselling_rounds_companyId_academicSessionId_ro_key" ON "admission_counselling_rounds"("companyId", "academicSessionId", "roundNumber");

-- CreateIndex
CREATE INDEX "admission_seat_allotments_companyId_idx" ON "admission_seat_allotments"("companyId");

-- CreateIndex
CREATE INDEX "admission_seat_allotments_applicationId_idx" ON "admission_seat_allotments"("applicationId");

-- CreateIndex
CREATE INDEX "admission_seat_allotments_counsellingRoundId_idx" ON "admission_seat_allotments"("counsellingRoundId");

-- CreateIndex
CREATE INDEX "admission_seat_allotments_seatMatrixId_idx" ON "admission_seat_allotments"("seatMatrixId");

-- CreateIndex
CREATE INDEX "admission_seat_allotments_status_idx" ON "admission_seat_allotments"("status");

-- CreateIndex
CREATE INDEX "admission_payments_companyId_idx" ON "admission_payments"("companyId");

-- CreateIndex
CREATE INDEX "admission_payments_applicationId_idx" ON "admission_payments"("applicationId");

-- CreateIndex
CREATE INDEX "admission_payments_status_idx" ON "admission_payments"("status");

-- CreateIndex
CREATE INDEX "admission_communications_companyId_idx" ON "admission_communications"("companyId");

-- CreateIndex
CREATE INDEX "admission_communications_applicationId_idx" ON "admission_communications"("applicationId");

-- CreateIndex
CREATE INDEX "admission_communications_stage_idx" ON "admission_communications"("stage");

-- CreateIndex
CREATE INDEX "admission_applications_academicSessionId_idx" ON "admission_applications"("academicSessionId");

-- CreateIndex
CREATE INDEX "admission_applications_admissionRoute_idx" ON "admission_applications"("admissionRoute");

-- CreateIndex
CREATE INDEX "admission_applications_meritRank_idx" ON "admission_applications"("meritRank");

-- CreateIndex
CREATE INDEX "student_profiles_lifecycleStatus_idx" ON "student_profiles"("lifecycleStatus");

-- CreateIndex
CREATE INDEX "student_profiles_domicileState_idx" ON "student_profiles"("domicileState");

-- CreateIndex
CREATE INDEX "student_profiles_photoDocumentId_idx" ON "student_profiles"("photoDocumentId");

-- CreateIndex
CREATE UNIQUE INDEX "student_profiles_companyId_aadhaarNumber_key" ON "student_profiles"("companyId", "aadhaarNumber");

-- AddForeignKey
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_photoDocumentId_fkey" FOREIGN KEY ("photoDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_transfer_history" ADD CONSTRAINT "student_transfer_history_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_transfer_history" ADD CONSTRAINT "student_transfer_history_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_deferments" ADD CONSTRAINT "student_deferments_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_deferments" ADD CONSTRAINT "student_deferments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_readmission_requests" ADD CONSTRAINT "student_readmission_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_readmission_requests" ADD CONSTRAINT "student_readmission_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_alumni" ADD CONSTRAINT "student_alumni_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_alumni" ADD CONSTRAINT "student_alumni_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_id_card_action_logs" ADD CONSTRAINT "student_id_card_action_logs_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_id_card_action_logs" ADD CONSTRAINT "student_id_card_action_logs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_sibling_links" ADD CONSTRAINT "student_sibling_links_primaryStudentId_fkey" FOREIGN KEY ("primaryStudentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_sibling_links" ADD CONSTRAINT "student_sibling_links_siblingStudentId_fkey" FOREIGN KEY ("siblingStudentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_sibling_links" ADD CONSTRAINT "student_sibling_links_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_health_records" ADD CONSTRAINT "student_health_records_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_health_records" ADD CONSTRAINT "student_health_records_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_address_change_requests" ADD CONSTRAINT "student_address_change_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_address_change_requests" ADD CONSTRAINT "student_address_change_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_profile_update_requests" ADD CONSTRAINT "student_profile_update_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_profile_update_requests" ADD CONSTRAINT "student_profile_update_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_grievances" ADD CONSTRAINT "student_grievances_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_grievances" ADD CONSTRAINT "student_grievances_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_applications" ADD CONSTRAINT "admission_applications_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "academic_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_form_templates" ADD CONSTRAINT "admission_form_templates_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_form_templates" ADD CONSTRAINT "admission_form_templates_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_form_templates" ADD CONSTRAINT "admission_form_templates_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_matrix" ADD CONSTRAINT "admission_seat_matrix_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_matrix" ADD CONSTRAINT "admission_seat_matrix_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_matrix" ADD CONSTRAINT "admission_seat_matrix_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_matrix" ADD CONSTRAINT "admission_seat_matrix_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "academic_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_counselling_rounds" ADD CONSTRAINT "admission_counselling_rounds_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_counselling_rounds" ADD CONSTRAINT "admission_counselling_rounds_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "academic_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_allotments" ADD CONSTRAINT "admission_seat_allotments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_allotments" ADD CONSTRAINT "admission_seat_allotments_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "admission_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_allotments" ADD CONSTRAINT "admission_seat_allotments_counsellingRoundId_fkey" FOREIGN KEY ("counsellingRoundId") REFERENCES "admission_counselling_rounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_seat_allotments" ADD CONSTRAINT "admission_seat_allotments_seatMatrixId_fkey" FOREIGN KEY ("seatMatrixId") REFERENCES "admission_seat_matrix"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_payments" ADD CONSTRAINT "admission_payments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_payments" ADD CONSTRAINT "admission_payments_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "admission_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_communications" ADD CONSTRAINT "admission_communications_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_communications" ADD CONSTRAINT "admission_communications_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "admission_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
