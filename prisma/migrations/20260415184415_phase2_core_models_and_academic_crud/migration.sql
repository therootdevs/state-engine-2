-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('FLAT', 'PERCENT');

-- CreateEnum
CREATE TYPE "DocumentEntityType" AS ENUM ('STUDENT', 'ADMISSION', 'LMS', 'CERTIFICATE', 'OTHER');

-- AlterTable
ALTER TABLE "admission_applications" ADD COLUMN     "feeStructureId" TEXT;

-- AlterTable
ALTER TABLE "admission_documents" ADD COLUMN     "documentId" TEXT;

-- AlterTable
ALTER TABLE "exams" ADD COLUMN     "gradingSchemeId" TEXT;

-- AlterTable
ALTER TABLE "fee_invoices" ADD COLUMN     "feeStructureId" TEXT,
ADD COLUMN     "installmentId" TEXT,
ADD COLUMN     "installmentNumber" INTEGER;

-- AlterTable
ALTER TABLE "lms_materials" ADD COLUMN     "documentId" TEXT;

-- AlterTable
ALTER TABLE "results" ADD COLUMN     "gradePoint" DOUBLE PRECISION,
ADD COLUMN     "gradingSchemeId" TEXT;

-- AlterTable
ALTER TABLE "sections" ADD COLUMN     "academicYearId" TEXT;

-- AlterTable
ALTER TABLE "student_compliance" ADD COLUMN     "addressProofDocumentId" TEXT,
ADD COLUMN     "consentFormDocumentId" TEXT,
ADD COLUMN     "idProofDocumentId" TEXT,
ADD COLUMN     "medicalRecordDocumentId" TEXT,
ADD COLUMN     "previousMarksheetDocumentId" TEXT;

-- CreateTable
CREATE TABLE "subject_faculty_assignments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "facultyMasterId" TEXT NOT NULL,
    "semesterId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_faculty_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "uploadedByUserId" TEXT,
    "verifiedByUserId" TEXT,
    "studentId" TEXT,
    "entityType" "DocumentEntityType" NOT NULL DEFAULT 'OTHER',
    "entityId" TEXT,
    "documentType" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "fileSizeBytes" INTEGER,
    "storageKey" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grading_schemes" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "grades" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "grading_schemes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fee_structures" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "academicYearId" TEXT,
    "name" TEXT NOT NULL,
    "category" "StudentCategory" NOT NULL,
    "admissionRoute" "AdmissionRoute",
    "studyYear" "StudyYear",
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fee_structures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fee_installments" (
    "id" TEXT NOT NULL,
    "feeStructureId" TEXT NOT NULL,
    "installmentNumber" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fee_installments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fee_discounts" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicYearId" TEXT,
    "name" TEXT NOT NULL,
    "discountType" "DiscountType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "approvedByUserId" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fee_discounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "subject_faculty_assignments_companyId_idx" ON "subject_faculty_assignments"("companyId");

-- CreateIndex
CREATE INDEX "subject_faculty_assignments_sectionId_idx" ON "subject_faculty_assignments"("sectionId");

-- CreateIndex
CREATE INDEX "subject_faculty_assignments_subjectId_idx" ON "subject_faculty_assignments"("subjectId");

-- CreateIndex
CREATE INDEX "subject_faculty_assignments_facultyMasterId_idx" ON "subject_faculty_assignments"("facultyMasterId");

-- CreateIndex
CREATE INDEX "subject_faculty_assignments_semesterId_idx" ON "subject_faculty_assignments"("semesterId");

-- CreateIndex
CREATE UNIQUE INDEX "subject_faculty_assignments_sectionId_subjectId_semesterId_key" ON "subject_faculty_assignments"("sectionId", "subjectId", "semesterId");

-- CreateIndex
CREATE INDEX "documents_companyId_idx" ON "documents"("companyId");

-- CreateIndex
CREATE INDEX "documents_uploadedByUserId_idx" ON "documents"("uploadedByUserId");

-- CreateIndex
CREATE INDEX "documents_verifiedByUserId_idx" ON "documents"("verifiedByUserId");

-- CreateIndex
CREATE INDEX "documents_studentId_idx" ON "documents"("studentId");

-- CreateIndex
CREATE INDEX "documents_entityType_entityId_idx" ON "documents"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "grading_schemes_companyId_idx" ON "grading_schemes"("companyId");

-- CreateIndex
CREATE INDEX "grading_schemes_isActive_idx" ON "grading_schemes"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "grading_schemes_companyId_name_key" ON "grading_schemes"("companyId", "name");

-- CreateIndex
CREATE INDEX "fee_structures_companyId_idx" ON "fee_structures"("companyId");

-- CreateIndex
CREATE INDEX "fee_structures_academicYearId_idx" ON "fee_structures"("academicYearId");

-- CreateIndex
CREATE INDEX "fee_structures_isActive_idx" ON "fee_structures"("isActive");

-- CreateIndex
CREATE INDEX "fee_installments_feeStructureId_idx" ON "fee_installments"("feeStructureId");

-- CreateIndex
CREATE UNIQUE INDEX "fee_installments_feeStructureId_installmentNumber_key" ON "fee_installments"("feeStructureId", "installmentNumber");

-- CreateIndex
CREATE INDEX "fee_discounts_companyId_idx" ON "fee_discounts"("companyId");

-- CreateIndex
CREATE INDEX "fee_discounts_studentId_idx" ON "fee_discounts"("studentId");

-- CreateIndex
CREATE INDEX "fee_discounts_academicYearId_idx" ON "fee_discounts"("academicYearId");

-- CreateIndex
CREATE INDEX "admission_applications_feeStructureId_idx" ON "admission_applications"("feeStructureId");

-- CreateIndex
CREATE INDEX "admission_documents_documentId_idx" ON "admission_documents"("documentId");

-- CreateIndex
CREATE INDEX "exams_gradingSchemeId_idx" ON "exams"("gradingSchemeId");

-- CreateIndex
CREATE INDEX "fee_invoices_feeStructureId_idx" ON "fee_invoices"("feeStructureId");

-- CreateIndex
CREATE INDEX "fee_invoices_installmentId_idx" ON "fee_invoices"("installmentId");

-- CreateIndex
CREATE INDEX "lms_materials_documentId_idx" ON "lms_materials"("documentId");

-- CreateIndex
CREATE INDEX "results_gradingSchemeId_idx" ON "results"("gradingSchemeId");

-- CreateIndex
CREATE INDEX "sections_academicYearId_idx" ON "sections"("academicYearId");

-- CreateIndex
CREATE INDEX "student_compliance_idProofDocumentId_idx" ON "student_compliance"("idProofDocumentId");

-- CreateIndex
CREATE INDEX "student_compliance_addressProofDocumentId_idx" ON "student_compliance"("addressProofDocumentId");

-- CreateIndex
CREATE INDEX "student_compliance_previousMarksheetDocumentId_idx" ON "student_compliance"("previousMarksheetDocumentId");

-- CreateIndex
CREATE INDEX "student_compliance_medicalRecordDocumentId_idx" ON "student_compliance"("medicalRecordDocumentId");

-- CreateIndex
CREATE INDEX "student_compliance_consentFormDocumentId_idx" ON "student_compliance"("consentFormDocumentId");

-- AddForeignKey
ALTER TABLE "sections" ADD CONSTRAINT "sections_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_faculty_assignments" ADD CONSTRAINT "subject_faculty_assignments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_faculty_assignments" ADD CONSTRAINT "subject_faculty_assignments_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_faculty_assignments" ADD CONSTRAINT "subject_faculty_assignments_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_faculty_assignments" ADD CONSTRAINT "subject_faculty_assignments_facultyMasterId_fkey" FOREIGN KEY ("facultyMasterId") REFERENCES "faculty_master"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_faculty_assignments" ADD CONSTRAINT "subject_faculty_assignments_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "semesters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_applications" ADD CONSTRAINT "admission_applications_feeStructureId_fkey" FOREIGN KEY ("feeStructureId") REFERENCES "fee_structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploadedByUserId_fkey" FOREIGN KEY ("uploadedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_documents" ADD CONSTRAINT "admission_documents_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_compliance" ADD CONSTRAINT "student_compliance_idProofDocumentId_fkey" FOREIGN KEY ("idProofDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_compliance" ADD CONSTRAINT "student_compliance_addressProofDocumentId_fkey" FOREIGN KEY ("addressProofDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_compliance" ADD CONSTRAINT "student_compliance_previousMarksheetDocumentId_fkey" FOREIGN KEY ("previousMarksheetDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_compliance" ADD CONSTRAINT "student_compliance_medicalRecordDocumentId_fkey" FOREIGN KEY ("medicalRecordDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_compliance" ADD CONSTRAINT "student_compliance_consentFormDocumentId_fkey" FOREIGN KEY ("consentFormDocumentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms_materials" ADD CONSTRAINT "lms_materials_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exams" ADD CONSTRAINT "exams_gradingSchemeId_fkey" FOREIGN KEY ("gradingSchemeId") REFERENCES "grading_schemes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "results" ADD CONSTRAINT "results_gradingSchemeId_fkey" FOREIGN KEY ("gradingSchemeId") REFERENCES "grading_schemes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grading_schemes" ADD CONSTRAINT "grading_schemes_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_feeStructureId_fkey" FOREIGN KEY ("feeStructureId") REFERENCES "fee_structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_installmentId_fkey" FOREIGN KEY ("installmentId") REFERENCES "fee_installments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_installments" ADD CONSTRAINT "fee_installments_feeStructureId_fkey" FOREIGN KEY ("feeStructureId") REFERENCES "fee_structures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_discounts" ADD CONSTRAINT "fee_discounts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_discounts" ADD CONSTRAINT "fee_discounts_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "student_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fee_discounts" ADD CONSTRAINT "fee_discounts_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE SET NULL ON UPDATE CASCADE;
