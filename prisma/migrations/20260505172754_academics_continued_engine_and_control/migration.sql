-- CreateEnum
CREATE TYPE "AcademicCalendarEventType" AS ENUM ('HOLIDAY', 'INSTITUTE_EVENT', 'EXAM_WINDOW');

-- CreateEnum
CREATE TYPE "ClassCancellationStatus" AS ENUM ('CANCELLED', 'MAKEUP_SCHEDULED', 'COMPLETED');

-- CreateTable
CREATE TABLE "student_semester_gpa" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "sgpa" DOUBLE PRECISION NOT NULL,
    "cgpa" DOUBLE PRECISION,
    "totalCredits" DOUBLE PRECISION NOT NULL,
    "earnedCredits" DOUBLE PRECISION NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_semester_gpa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_backlogs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "semesterId" TEXT,
    "examId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'FAILED',
    "reExamDate" TIMESTAMP(3),
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_backlogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_detentions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "semesterId" TEXT,
    "attendancePercent" DOUBLE PRECISION NOT NULL,
    "thresholdPercent" DOUBLE PRECISION NOT NULL,
    "hallTicketBlocked" BOOLEAN NOT NULL DEFAULT true,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_detentions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "elective_slot_groups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "semesterId" TEXT,
    "sectionId" TEXT,
    "minSelect" INTEGER NOT NULL DEFAULT 1,
    "maxSelect" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "elective_slot_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "elective_slot_subjects" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "slotGroupId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "elective_slot_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_elective_selections" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "slotGroupId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_elective_selections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_calendar_events" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "eventType" "AcademicCalendarEventType" NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "academic_calendar_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_cancellations" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "subjectId" TEXT,
    "facultyMasterId" TEXT,
    "cancelledDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "makeupSessionDate" TIMESTAMP(3),
    "makeupAttendanceSessionId" TEXT,
    "status" "ClassCancellationStatus" NOT NULL DEFAULT 'CANCELLED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "class_cancellations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_internal_marks" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "componentName" TEXT NOT NULL,
    "marksObtained" DOUBLE PRECISION NOT NULL,
    "maxMarks" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_internal_marks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subject_co_po_mapping" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "coCode" TEXT NOT NULL,
    "poCode" TEXT NOT NULL,
    "mappedLevel" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_co_po_mapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "batch_progression_rules" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "branchId" TEXT,
    "departmentId" TEXT,
    "studyYear" "StudyYear",
    "maxBacklogsAllowed" INTEGER NOT NULL DEFAULT 0,
    "minSgpaRequired" DOUBLE PRECISION DEFAULT 0,
    "attendanceThreshold" DOUBLE PRECISION DEFAULT 75,
    "atktAllowed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "batch_progression_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subject_department_share" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "ownerDepartmentId" TEXT NOT NULL,
    "consumerDepartmentId" TEXT NOT NULL,
    "sectionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_department_share_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "syllabus_coverage_entries" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "facultyMasterId" TEXT,
    "topic" TEXT NOT NULL,
    "coveredOn" TIMESTAMP(3) NOT NULL,
    "completionPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "syllabus_coverage_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subject_lecture_plans" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "sectionId" TEXT,
    "facultyMasterId" TEXT,
    "unitName" TEXT NOT NULL,
    "plannedHours" DOUBLE PRECISION,
    "documentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_lecture_plans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_semester_gpa_companyId_idx" ON "student_semester_gpa"("companyId");

-- CreateIndex
CREATE INDEX "student_semester_gpa_studentId_idx" ON "student_semester_gpa"("studentId");

-- CreateIndex
CREATE INDEX "student_semester_gpa_semesterId_idx" ON "student_semester_gpa"("semesterId");

-- CreateIndex
CREATE UNIQUE INDEX "student_semester_gpa_companyId_studentId_semesterId_key" ON "student_semester_gpa"("companyId", "studentId", "semesterId");

-- CreateIndex
CREATE INDEX "student_backlogs_companyId_idx" ON "student_backlogs"("companyId");

-- CreateIndex
CREATE INDEX "student_backlogs_studentId_idx" ON "student_backlogs"("studentId");

-- CreateIndex
CREATE INDEX "student_backlogs_subjectId_idx" ON "student_backlogs"("subjectId");

-- CreateIndex
CREATE INDEX "student_detentions_companyId_idx" ON "student_detentions"("companyId");

-- CreateIndex
CREATE INDEX "student_detentions_studentId_idx" ON "student_detentions"("studentId");

-- CreateIndex
CREATE INDEX "elective_slot_groups_companyId_idx" ON "elective_slot_groups"("companyId");

-- CreateIndex
CREATE INDEX "elective_slot_subjects_companyId_idx" ON "elective_slot_subjects"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "elective_slot_subjects_slotGroupId_subjectId_key" ON "elective_slot_subjects"("slotGroupId", "subjectId");

-- CreateIndex
CREATE INDEX "student_elective_selections_companyId_idx" ON "student_elective_selections"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "student_elective_selections_studentId_slotGroupId_subjectId_key" ON "student_elective_selections"("studentId", "slotGroupId", "subjectId");

-- CreateIndex
CREATE INDEX "academic_calendar_events_companyId_idx" ON "academic_calendar_events"("companyId");

-- CreateIndex
CREATE INDEX "academic_calendar_events_eventType_idx" ON "academic_calendar_events"("eventType");

-- CreateIndex
CREATE INDEX "class_cancellations_companyId_idx" ON "class_cancellations"("companyId");

-- CreateIndex
CREATE INDEX "class_cancellations_sectionId_idx" ON "class_cancellations"("sectionId");

-- CreateIndex
CREATE INDEX "student_internal_marks_companyId_idx" ON "student_internal_marks"("companyId");

-- CreateIndex
CREATE INDEX "student_internal_marks_studentId_idx" ON "student_internal_marks"("studentId");

-- CreateIndex
CREATE INDEX "student_internal_marks_subjectId_idx" ON "student_internal_marks"("subjectId");

-- CreateIndex
CREATE INDEX "subject_co_po_mapping_companyId_idx" ON "subject_co_po_mapping"("companyId");

-- CreateIndex
CREATE INDEX "subject_co_po_mapping_subjectId_idx" ON "subject_co_po_mapping"("subjectId");

-- CreateIndex
CREATE INDEX "batch_progression_rules_companyId_idx" ON "batch_progression_rules"("companyId");

-- CreateIndex
CREATE INDEX "subject_department_share_companyId_idx" ON "subject_department_share"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "subject_department_share_subjectId_ownerDepartmentId_consum_key" ON "subject_department_share"("subjectId", "ownerDepartmentId", "consumerDepartmentId", "sectionId");

-- CreateIndex
CREATE INDEX "syllabus_coverage_entries_companyId_idx" ON "syllabus_coverage_entries"("companyId");

-- CreateIndex
CREATE INDEX "syllabus_coverage_entries_sectionId_idx" ON "syllabus_coverage_entries"("sectionId");

-- CreateIndex
CREATE INDEX "syllabus_coverage_entries_subjectId_idx" ON "syllabus_coverage_entries"("subjectId");

-- CreateIndex
CREATE INDEX "subject_lecture_plans_companyId_idx" ON "subject_lecture_plans"("companyId");

-- CreateIndex
CREATE INDEX "subject_lecture_plans_subjectId_idx" ON "subject_lecture_plans"("subjectId");
