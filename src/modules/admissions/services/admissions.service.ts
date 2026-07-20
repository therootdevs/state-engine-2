import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import {
  CreateParentDto,
  UpdateParentDto,
  CreateAdmissionApplicationDto,
  UpdateAdmissionStatusDto,
  ConvertAdmissionToStudentDto,
  CreateAdmissionDocumentDto,
  VerifyAdmissionDocumentDto,
  UpsertStudentComplianceDto,
  UpsertParentCommunicationPreferenceDto,
  UpsertAdmissionFormTemplateDto,
  UpsertSeatMatrixDto,
  CreateCounsellingRoundDto,
  GenerateMeritListDto,
  RunSeatAllotmentDto,
  ReleaseSeatDto,
  RecordAdmissionPaymentDto,
  WithdrawApplicationDto,
  GenerateOfferLetterDto,
  BulkImportAdmissionApplicationsDto,
} from '@/modules/admissions/dtos/admissions.dto';
import { promises as fs } from 'fs';
import { extname, join } from 'path';
import { StorageService } from '@/common/services/storage.service';
import { MalwareScanService } from '@/common/services/malware-scan.service';

@Injectable()
export class AdmissionsService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private storage: StorageService,
    private malwareScan: MalwareScanService,
  ) {}

  // PARENT METHODS
  async createParent(companyId: string, createParentDto: CreateParentDto) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: createParentDto.userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    // Check if parent already exists for this user
    const existingParent = await this.prisma.parent.findUnique({
      where: { userId: createParentDto.userId },
    });

    if (existingParent) {
      throw new ConflictException(
        'Parent profile already exists for this user',
      );
    }

    return this.prisma.parent.create({
      data: {
        id: uuidv4(),
        userId: createParentDto.userId,
        companyId,
        relation: createParentDto.relation,
        occupation: createParentDto.occupation,
      },
      include: {
        user: true,
        studentMaps: true,
      },
    });
  }

  async getParent(parentId: string, companyId: string) {
    const parent = await this.prisma.parent.findUnique({
      where: { id: parentId },
      include: {
        user: true,
        studentMaps: {
          include: {
            studentProfile: true,
          },
        },
      },
    });

    if (!parent || parent.companyId !== companyId) {
      throw new NotFoundException('Parent not found');
    }

    return parent;
  }

  async getParentsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.parent.findMany({
      where: { companyId },
      include: {
        user: true,
        studentMaps: true,
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getParentsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.parent.count({
      where: { companyId },
    });
  }

  async updateParent(
    parentId: string,
    companyId: string,
    updateParentDto: UpdateParentDto,
  ) {
    // Validate parent exists
    await this.getParent(parentId, companyId);

    return this.prisma.parent.update({
      where: { id: parentId },
      data: updateParentDto,
      include: {
        user: true,
        studentMaps: true,
      },
    });
  }

  async deleteParent(parentId: string, companyId: string) {
    // Validate parent exists
    await this.getParent(parentId, companyId);

    return this.prisma.parent.delete({
      where: { id: parentId },
    });
  }

  async getParentStudents(parentId: string, companyId: string) {
    // Validate parent exists
    await this.getParent(parentId, companyId);

    return this.prisma.studentParentMap.findMany({
      where: {
        parentId,
        companyId,
      },
      include: {
        studentProfile: {
          include: {
            user: true,
            enrollments: {
              include: {
                section: true,
              },
            },
          },
        },
      },
    });
  }

  async createAdmissionApplication(
    companyId: string,
    dto: CreateAdmissionApplicationDto,
    userId?: string,
  ) {
    if (dto.academicSessionId) {
      const session = await (this.prisma as any).academicSession.findUnique({
        where: { id: dto.academicSessionId },
      });
      if (!session || session.companyId !== companyId) {
        throw new NotFoundException('Academic session not found');
      }
    }

    const normalizedEmail = dto.applicantEmail?.trim().toLowerCase();
    const normalizedPhone = dto.applicantPhone?.trim();
    if (dto.academicSessionId && (normalizedEmail || normalizedPhone)) {
      const duplicate = await (
        this.prisma as any
      ).admissionApplication.findFirst({
        where: {
          companyId,
          academicSessionId: dto.academicSessionId,
          OR: [
            normalizedEmail ? { applicantEmail: normalizedEmail } : undefined,
            normalizedPhone ? { applicantPhone: normalizedPhone } : undefined,
          ].filter(Boolean),
          status: { not: 'WITHDRAWN' },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          'Duplicate application detected for the same applicant and session',
        );
      }
    }

    if (dto.studentId) {
      const student = await this.prisma.studentProfile.findUnique({
        where: { id: dto.studentId },
      });

      if (!student || student.companyId !== companyId) {
        throw new NotFoundException('Student not found');
      }
    }

    const scholarship = this.checkScholarshipEligibility(dto.entranceExamScore);

    const application = await (this.prisma as any).admissionApplication.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        applicantName: dto.applicantName,
        applicantEmail: normalizedEmail || dto.applicantEmail,
        applicantPhone: normalizedPhone || dto.applicantPhone,
        intendedBranchId: dto.intendedBranchId,
        intendedDepartmentId: dto.intendedDepartmentId,
        studyYear: dto.studyYear,
        admissionRoute: dto.admissionRoute,
        academicSessionId: dto.academicSessionId,
        sourceTag: dto.sourceTag,
        customFormData: dto.customFormData,
        entranceExamScore: dto.entranceExamScore,
        scholarshipEligible: scholarship.eligible,
        scholarshipPercent: scholarship.percent,
        status: 'ENQUIRY',
        remarks: dto.remarks,
      },
    });

    await (this.prisma as any).admissionTimeline.create({
      data: {
        id: uuidv4(),
        applicationId: application.id,
        companyId,
        fromStatus: null,
        toStatus: 'ENQUIRY',
        actionByUserId: userId,
        remarks: 'Application created',
      },
    });

    return application;
  }

  async createPublicAdmissionApplication(
    companyId: string,
    dto: CreateAdmissionApplicationDto,
  ) {
    return this.createAdmissionApplication(companyId, dto);
  }

  async getAdmissionApplications(
    companyId: string,
    status?: string,
    academicSessionId?: string,
  ) {
    return (this.prisma as any).admissionApplication.findMany({
      where: {
        companyId,
        status: status || undefined,
        academicSessionId: academicSessionId || undefined,
      },
      include: {
        studentProfile: {
          include: {
            user: true,
          },
        },
        documents: true,
        timeline: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateAdmissionStatus(
    applicationId: string,
    companyId: string,
    dto: UpdateAdmissionStatusDto,
    userId?: string,
  ) {
    const application = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: {
        documents: true,
      },
    });

    if (!application || application.companyId !== companyId) {
      throw new NotFoundException('Admission application not found');
    }

    if (['OFFERED', 'ADMITTED'].includes(dto.status)) {
      if (application.documents.length === 0) {
        throw new BadRequestException(
          'At least one admission document is required before offering admission',
        );
      }

      const hasUnverified = application.documents.some(
        (doc) => doc.verificationStatus !== 'VERIFIED',
      );

      if (hasUnverified) {
        throw new BadRequestException(
          'All admission documents must be verified before OFFERED/ADMITTED status',
        );
      }
    }

    const updated = await this.prisma.admissionApplication.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        remarks: dto.remarks,
      },
    });

    await this.prisma.admissionTimeline.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        fromStatus: application.status,
        toStatus: dto.status,
        actionByUserId: userId,
        remarks: dto.remarks,
      },
    });

    await this.queueStageCommunication(
      companyId,
      updated.id,
      dto.status as any,
      application.applicantEmail || application.applicantPhone || null,
    );

    return updated;
  }

  async addAdmissionDocument(
    applicationId: string,
    companyId: string,
    dto: CreateAdmissionDocumentDto,
    userId?: string,
  ) {
    const application = await (
      this.prisma as any
    ).admissionApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application || application.companyId !== companyId) {
      throw new NotFoundException('Admission application not found');
    }

    const fileName = dto.documentUrl
      ? dto.documentUrl.split('/').filter(Boolean).pop() ||
        `${dto.documentType}.bin`
      : `${dto.documentType}.bin`;

    const storageKey =
      dto.documentUrl || `admissions/${applicationId}/${fileName}`;

    const storedDocument = await (this.prisma as any).document.create({
      data: {
        id: uuidv4(),
        companyId,
        uploadedByUserId: userId,
        studentId: application.studentId,
        entityType: 'ADMISSION',
        entityId: applicationId,
        documentType: dto.documentType,
        fileName,
        storageKey,
      },
    });

    const document = await (this.prisma as any).admissionDocument.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        documentType: dto.documentType,
        documentId: storedDocument.id,
        documentUrl: dto.documentUrl,
        verificationStatus: 'PENDING',
      },
    });

    await (this.prisma as any).admissionTimeline.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        fromStatus: application.status,
        toStatus: application.status,
        actionByUserId: userId,
        remarks: `Document added: ${dto.documentType}`,
      },
    });

    return document;
  }

  async uploadAdmissionDocument(
    applicationId: string,
    companyId: string,
    documentType: string,
    file: any,
    userId?: string,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException('File upload is required');
    }

    const application = await (
      this.prisma as any
    ).admissionApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application || application.companyId !== companyId) {
      throw new NotFoundException('Admission application not found');
    }

    const safeName = this.sanitizeFileName(file.originalname || 'document.bin');
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = extname(safeName);
    const baseName = safeName.replace(extension, '') || 'document';
    const fileName = `${baseName}-${suffix}${extension}`;
    const relativeDir = join('admissions', applicationId);
    const storageKey = join(relativeDir, fileName).replace(/\\/g, '/');
    await this.malwareScan.scanOrThrow(file.buffer, file.originalname);
    await this.storage.saveBuffer(storageKey, file.buffer);

    const storedDocument = await (this.prisma as any).document.create({
      data: {
        id: uuidv4(),
        companyId,
        uploadedByUserId: userId,
        studentId: application.studentId,
        entityType: 'ADMISSION',
        entityId: applicationId,
        documentType,
        fileName,
        mimeType: file.mimetype,
        fileSizeBytes: file.size,
        storageKey,
      },
    });

    const admissionDocument = await (
      this.prisma as any
    ).admissionDocument.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        documentType,
        documentId: storedDocument.id,
        documentUrl: `/uploads/${storageKey}`,
        verificationStatus: 'PENDING',
      },
    });

    await (this.prisma as any).admissionTimeline.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        fromStatus: application.status,
        toStatus: application.status,
        actionByUserId: userId,
        remarks: `Document uploaded: ${documentType}`,
      },
    });

    return admissionDocument;
  }

  private sanitizeFileName(fileName: string) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  async convertAdmissionToStudent(
    applicationId: string,
    companyId: string,
    dto: ConvertAdmissionToStudentDto,
    userId?: string,
  ) {
    const application = await this.prisma.admissionApplication.findUnique({
      where: { id: applicationId },
      include: { documents: true },
    });

    if (!application || application.companyId !== companyId) {
      throw new NotFoundException('Admission application not found');
    }

    if (application.studentId) {
      throw new ConflictException('Application is already linked to a student');
    }

    if (application.status === 'REJECTED') {
      throw new BadRequestException(
        'Rejected applications cannot be converted',
      );
    }

    if (application.documents.length === 0) {
      throw new BadRequestException(
        'At least one verified admission document is required',
      );
    }

    const paymentSummary = await (
      this.prisma as any
    ).admissionPayment.aggregate({
      where: { applicationId, companyId, status: 'PAID' },
      _sum: { amount: true },
    });
    const paidAmount = Number(paymentSummary?._sum?.amount || 0);
    if (paidAmount <= 0) {
      throw new BadRequestException(
        'Admission-stage payment is required before student profile creation',
      );
    }

    const hasUnverifiedDocument = application.documents.some(
      (d) => d.verificationStatus !== 'VERIFIED',
    );

    if (hasUnverifiedDocument) {
      throw new BadRequestException(
        'All admission documents must be verified before conversion',
      );
    }

    const normalizedEmail = (dto.email || application.applicantEmail || '')
      .trim()
      .toLowerCase();
    if (!normalizedEmail) {
      throw new BadRequestException(
        'Email is required to create student account',
      );
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      throw new ConflictException('Email is already used by another user');
    }

    const existingRegistration = await this.prisma.studentProfile.findFirst({
      where: {
        companyId,
        registrationNo: dto.registrationNo,
      },
    });
    if (existingRegistration) {
      throw new ConflictException('Registration number already exists');
    }

    const branch = await this.prisma.branch.findUnique({
      where: { id: dto.branchId },
    });
    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }

    if (dto.departmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: dto.departmentId },
      });
      if (!department || department.companyId !== companyId) {
        throw new NotFoundException('Department not found');
      }
    }

    const [nameFirst, ...nameRest] = application.applicantName
      .trim()
      .split(' ');
    const firstName = dto.firstName || nameFirst || 'Student';
    const lastName = dto.lastName || nameRest.join(' ') || 'User';
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const admissionDate = dto.admissionDate
      ? new Date(dto.admissionDate)
      : new Date();
    const category = dto.category || 'GENERAL';
    const studyYear = dto.studyYear || application.studyYear || 'FIRST';
    const admissionRoute =
      dto.admissionRoute || application.admissionRoute || 'FIRST_YEAR';

    const result = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          id: uuidv4(),
          email: normalizedEmail,
          password: hashedPassword,
          firstName,
          lastName,
          phone: dto.phone || application.applicantPhone,
          companyId,
          isActive: true,
        },
      });

      const studentRole = await tx.role.findFirst({
        where: {
          companyId,
          name: 'STUDENT',
        },
      });

      if (studentRole) {
        await tx.userRoleAssignment.create({
          data: {
            id: uuidv4(),
            userId: createdUser.id,
            roleId: studentRole.id,
            companyId,
          },
        });
      }

      const createdStudent = await tx.studentProfile.create({
        data: {
          id: uuidv4(),
          userId: createdUser.id,
          registrationNo: dto.registrationNo,
          companyId,
          branchId: dto.branchId,
          departmentId: dto.departmentId,
          dateOfBirth: new Date(dto.dateOfBirth),
          gender: dto.gender,
          category,
          admissionRoute,
          studyYear,
          studentClass: dto.studentClass,
          rollNumber: dto.rollNumber,
          admissionDate,
        },
      });

      const updatedApplication = await tx.admissionApplication.update({
        where: { id: applicationId },
        data: {
          studentId: createdStudent.id,
          status: 'ADMITTED',
          remarks: `Converted to student profile (${createdStudent.registrationNo})`,
        },
      });

      await tx.admissionTimeline.create({
        data: {
          id: uuidv4(),
          applicationId,
          companyId,
          fromStatus: application.status,
          toStatus: 'ADMITTED',
          actionByUserId: userId,
          remarks: `Converted to student profile (${createdStudent.registrationNo})`,
        },
      });

      return {
        user: createdUser,
        student: createdStudent,
        application: updatedApplication,
      };
    });

    const policy = await this.prisma.feePolicy.findUnique({
      where: {
        companyId_category: {
          companyId,
          category,
        },
      },
    });

    // Keep student finance bootstrapping consistent with StudentsService path.
    this.eventEmitter.emit('student.created', {
      studentId: result.student.id,
      companyId,
      userId: result.user.id,
      category,
      admissionDate: admissionDate.toISOString(),
      defaultFeeAmount: policy?.defaultAmount || 0,
      initialFeePayment: 0,
    });

    return result;
  }

  async verifyAdmissionDocument(
    documentId: string,
    companyId: string,
    dto: VerifyAdmissionDocumentDto,
    userId?: string,
  ) {
    const document = await (this.prisma as any).admissionDocument.findUnique({
      where: { id: documentId },
    });

    if (!document || document.companyId !== companyId) {
      throw new NotFoundException('Admission document not found');
    }

    const updated = await (this.prisma as any).admissionDocument.update({
      where: { id: documentId },
      data: {
        verificationStatus: dto.verificationStatus,
        verificationRemark: dto.verificationRemark,
      },
    });

    if (document.documentId) {
      await (this.prisma as any).document.update({
        where: { id: document.documentId },
        data: {
          isVerified: dto.verificationStatus === 'VERIFIED',
          verifiedByUserId:
            dto.verificationStatus === 'VERIFIED' ? userId : null,
          verifiedAt: dto.verificationStatus === 'VERIFIED' ? new Date() : null,
          remarks: dto.verificationRemark,
        },
      });
    }

    const application = await (
      this.prisma as any
    ).admissionApplication.findUnique({
      where: { id: document.applicationId },
    });

    if (application) {
      await (this.prisma as any).admissionTimeline.create({
        data: {
          id: uuidv4(),
          applicationId: application.id,
          companyId,
          fromStatus: application.status,
          toStatus: application.status,
          actionByUserId: userId,
          remarks: `Document ${document.documentType}: ${dto.verificationStatus}`,
        },
      });
    }

    return updated;
  }

  async upsertStudentCompliance(
    studentId: string,
    companyId: string,
    dto: UpsertStudentComplianceDto,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    return (this.prisma as any).studentCompliance.upsert({
      where: { studentId },
      update: {
        profileComplete: dto.profileComplete,
        idProofSubmitted: dto.idProofSubmitted,
        addressProofSubmitted: dto.addressProofSubmitted,
        previousMarksheetSubmitted: dto.previousMarksheetSubmitted,
        medicalRecordSubmitted: dto.medicalRecordSubmitted,
        consentFormSubmitted: dto.consentFormSubmitted,
        notes: dto.notes,
      },
      create: {
        id: uuidv4(),
        studentId,
        companyId,
        profileComplete: dto.profileComplete ?? false,
        idProofSubmitted: dto.idProofSubmitted ?? false,
        addressProofSubmitted: dto.addressProofSubmitted ?? false,
        previousMarksheetSubmitted: dto.previousMarksheetSubmitted ?? false,
        medicalRecordSubmitted: dto.medicalRecordSubmitted ?? false,
        consentFormSubmitted: dto.consentFormSubmitted ?? false,
        notes: dto.notes,
      },
    });
  }

  async getStudentCompliance(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    return (this.prisma as any).studentCompliance.findUnique({
      where: { studentId },
    });
  }

  async upsertParentCommunicationPreference(
    parentId: string,
    companyId: string,
    dto: UpsertParentCommunicationPreferenceDto,
  ) {
    await this.getParent(parentId, companyId);

    return (this.prisma as any).parentCommunicationPreference.upsert({
      where: { parentId },
      update: {
        emailEnabled: dto.emailEnabled,
        smsEnabled: dto.smsEnabled,
        pushEnabled: dto.pushEnabled,
        doNotDisturbStart: dto.doNotDisturbStart,
        doNotDisturbEnd: dto.doNotDisturbEnd,
      },
      create: {
        id: uuidv4(),
        parentId,
        companyId,
        emailEnabled: dto.emailEnabled ?? true,
        smsEnabled: dto.smsEnabled ?? false,
        pushEnabled: dto.pushEnabled ?? true,
        doNotDisturbStart: dto.doNotDisturbStart,
        doNotDisturbEnd: dto.doNotDisturbEnd,
      },
    });
  }

  async getParentCommunicationPreference(parentId: string, companyId: string) {
    await this.getParent(parentId, companyId);

    return (this.prisma as any).parentCommunicationPreference.findUnique({
      where: { parentId },
    });
  }

  async upsertAdmissionFormTemplate(
    companyId: string,
    dto: UpsertAdmissionFormTemplateDto,
  ) {
    const existing = await (this.prisma as any).admissionFormTemplate.findFirst(
      {
        where: {
          companyId,
          branchId: dto.branchId ?? null,
          departmentId: dto.departmentId ?? null,
          admissionRoute: dto.admissionRoute ?? null,
        },
      },
    );

    if (existing) {
      return (this.prisma as any).admissionFormTemplate.update({
        where: { id: existing.id },
        data: { fieldsConfig: dto.fieldsConfig, isActive: true },
      });
    }

    return (this.prisma as any).admissionFormTemplate.create({
      data: {
        id: uuidv4(),
        companyId,
        branchId: dto.branchId ?? null,
        departmentId: dto.departmentId ?? null,
        admissionRoute: dto.admissionRoute ?? null,
        fieldsConfig: dto.fieldsConfig,
      },
    });
  }

  async getAdmissionFormTemplate(
    companyId: string,
    branchId?: string,
    departmentId?: string,
    admissionRoute?: string,
  ) {
    return (this.prisma as any).admissionFormTemplate.findFirst({
      where: {
        companyId,
        branchId: branchId ?? null,
        departmentId: departmentId ?? null,
        admissionRoute: admissionRoute ?? null,
        isActive: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async upsertSeatMatrix(companyId: string, dto: UpsertSeatMatrixDto) {
    return (this.prisma as any).admissionSeatMatrix.upsert({
      where: {
        companyId_branchId_departmentId_admissionRoute_academicSessionId: {
          companyId,
          branchId: dto.branchId,
          departmentId: dto.departmentId ?? null,
          admissionRoute: dto.admissionRoute,
          academicSessionId: dto.academicSessionId,
        },
      },
      update: { totalSeats: dto.totalSeats },
      create: {
        id: uuidv4(),
        companyId,
        branchId: dto.branchId,
        departmentId: dto.departmentId ?? null,
        admissionRoute: dto.admissionRoute,
        academicSessionId: dto.academicSessionId,
        totalSeats: dto.totalSeats,
      },
    });
  }

  async getSeatMatrix(companyId: string, academicSessionId?: string) {
    return (this.prisma as any).admissionSeatMatrix.findMany({
      where: { companyId, academicSessionId: academicSessionId || undefined },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCounsellingRound(
    companyId: string,
    dto: CreateCounsellingRoundDto,
  ) {
    return (this.prisma as any).admissionCounsellingRound.create({
      data: {
        id: uuidv4(),
        companyId,
        academicSessionId: dto.academicSessionId,
        name: dto.name,
        roundNumber: dto.roundNumber,
        status: 'OPEN',
      },
    });
  }

  async generateMeritList(companyId: string, dto: GenerateMeritListDto) {
    const apps = await (this.prisma as any).admissionApplication.findMany({
      where: {
        companyId,
        academicSessionId: dto.academicSessionId,
        intendedBranchId: dto.branchId || undefined,
        intendedDepartmentId: dto.departmentId || undefined,
        admissionRoute: dto.admissionRoute || undefined,
        status: {
          in: ['ENQUIRY', 'APPLICATION_SUBMITTED', 'UNDER_REVIEW', 'OFFERED'],
        },
      },
      orderBy: [{ entranceExamScore: 'desc' }, { createdAt: 'asc' }],
    });

    const updates: Array<{ id: string; meritRank: number }> = [];
    for (let i = 0; i < apps.length; i += 1) {
      const meritRank = i + 1;
      await (this.prisma as any).admissionApplication.update({
        where: { id: apps[i].id },
        data: { meritRank },
      });
      updates.push({ id: apps[i].id, meritRank });
    }
    return { count: updates.length, updates };
  }

  async runSeatAllotment(companyId: string, dto: RunSeatAllotmentDto) {
    const round = await (
      this.prisma as any
    ).admissionCounsellingRound.findFirst({
      where: { id: dto.counsellingRoundId, companyId },
    });
    if (!round) throw new NotFoundException('Counselling round not found');

    const matrices = await (this.prisma as any).admissionSeatMatrix.findMany({
      where: { companyId, academicSessionId: round.academicSessionId },
    });

    const results: any[] = [];
    for (const matrix of matrices) {
      const candidates = await (
        this.prisma as any
      ).admissionApplication.findMany({
        where: {
          companyId,
          academicSessionId: round.academicSessionId,
          intendedBranchId: matrix.branchId,
          intendedDepartmentId: matrix.departmentId,
          admissionRoute: matrix.admissionRoute,
          meritRank: { not: null },
          status: {
            in: ['UNDER_REVIEW', 'OFFERED', 'APPLICATION_SUBMITTED', 'ENQUIRY'],
          },
        },
        orderBy: { meritRank: 'asc' },
      });

      const seatsAvailable = Math.max(
        0,
        matrix.totalSeats - matrix.filledSeats,
      );
      for (let i = 0; i < candidates.length; i += 1) {
        const app = candidates[i];
        if (i < seatsAvailable) {
          const allotment = await (
            this.prisma as any
          ).admissionSeatAllotment.create({
            data: {
              id: uuidv4(),
              companyId,
              applicationId: app.id,
              counsellingRoundId: round.id,
              seatMatrixId: matrix.id,
              status: 'ALLOTTED',
              allotmentRank: app.meritRank,
            },
          });
          await (this.prisma as any).admissionApplication.update({
            where: { id: app.id },
            data: { status: 'OFFERED' },
          });
          results.push(allotment);
        } else {
          const waitlist = await (
            this.prisma as any
          ).admissionSeatAllotment.create({
            data: {
              id: uuidv4(),
              companyId,
              applicationId: app.id,
              counsellingRoundId: round.id,
              seatMatrixId: matrix.id,
              status: 'WAITLISTED',
              waitlistNumber: i - seatsAvailable + 1,
              allotmentRank: app.meritRank,
            },
          });
          results.push(waitlist);
        }
      }

      await (this.prisma as any).admissionSeatMatrix.update({
        where: { id: matrix.id },
        data: {
          filledSeats:
            matrix.filledSeats + Math.min(seatsAvailable, candidates.length),
        },
      });
    }

    return { roundId: round.id, generated: results.length };
  }

  async releaseSeatAndPromoteWaitlist(companyId: string, dto: ReleaseSeatDto) {
    const allotment = await (
      this.prisma as any
    ).admissionSeatAllotment.findFirst({
      where: { id: dto.seatAllotmentId, companyId },
    });
    if (!allotment) throw new NotFoundException('Seat allotment not found');

    await (this.prisma as any).admissionSeatAllotment.update({
      where: { id: allotment.id },
      data: { status: 'RELEASED', releasedAt: new Date() },
    });

    const nextWaitlisted = await (
      this.prisma as any
    ).admissionSeatAllotment.findFirst({
      where: {
        companyId,
        counsellingRoundId: allotment.counsellingRoundId,
        seatMatrixId: allotment.seatMatrixId,
        status: 'WAITLISTED',
      },
      orderBy: { waitlistNumber: 'asc' },
    });

    if (!nextWaitlisted) return { released: allotment.id, promoted: null };

    const promoted = await (this.prisma as any).admissionSeatAllotment.update({
      where: { id: nextWaitlisted.id },
      data: { status: 'ALLOTTED', waitlistNumber: null },
    });
    await (this.prisma as any).admissionApplication.update({
      where: { id: promoted.applicationId },
      data: { status: 'OFFERED' },
    });
    return { released: allotment.id, promoted: promoted.id };
  }

  async generateOfferLetter(
    applicationId: string,
    companyId: string,
    dto: GenerateOfferLetterDto,
  ) {
    const application = await (
      this.prisma as any
    ).admissionApplication.findFirst({
      where: { id: applicationId, companyId },
    });
    if (!application)
      throw new NotFoundException('Admission application not found');

    const fileName = `offer-letter-${applicationId}.pdf`;
    const relativeDir = join('admissions', applicationId);
    const storageKey = join(relativeDir, fileName).replace(/\\/g, '/');
    const absoluteDir = join(process.cwd(), 'uploads', relativeDir);
    const absolutePath = join(process.cwd(), 'uploads', storageKey);
    await fs.mkdir(absoluteDir, { recursive: true });
    const content = `Offer Letter\nApplicant: ${application.applicantName}\nApplication: ${application.id}\nRemark: ${dto.remark || '-'}\nIssued: ${new Date().toISOString()}\n`;
    await fs.writeFile(absolutePath, content, 'utf-8');

    return (this.prisma as any).admissionApplication.update({
      where: { id: applicationId },
      data: {
        offerLetterUrl: `/uploads/${storageKey}`,
        offerLetterIssuedAt: new Date(),
        status: 'OFFERED',
      },
    });
  }

  async recordAdmissionPayment(
    applicationId: string,
    companyId: string,
    dto: RecordAdmissionPaymentDto,
  ) {
    const application = await (
      this.prisma as any
    ).admissionApplication.findFirst({
      where: { id: applicationId, companyId },
    });
    if (!application)
      throw new NotFoundException('Admission application not found');

    const payment = await (this.prisma as any).admissionPayment.create({
      data: {
        id: uuidv4(),
        companyId,
        applicationId,
        amount: dto.amount,
        transactionRef: dto.transactionRef,
        remarks: dto.remarks,
        status: 'PAID',
      },
    });

    await (this.prisma as any).admissionApplication.update({
      where: { id: applicationId },
      data: { admissionPaymentStatus: 'PAID' },
    });
    return payment;
  }

  async withdrawApplication(
    applicationId: string,
    companyId: string,
    userId: string,
    dto: WithdrawApplicationDto,
  ) {
    const application = await (
      this.prisma as any
    ).admissionApplication.findFirst({
      where: { id: applicationId, companyId },
    });
    if (!application)
      throw new NotFoundException('Admission application not found');

    const updated = await (this.prisma as any).admissionApplication.update({
      where: { id: applicationId },
      data: {
        status: 'WITHDRAWN',
        withdrawnAt: new Date(),
        withdrawalReason: dto.reason,
        admissionPaymentStatus: dto.triggerRefund
          ? 'REFUND_PENDING'
          : application.admissionPaymentStatus,
      },
    });

    await (this.prisma as any).admissionTimeline.create({
      data: {
        id: uuidv4(),
        applicationId,
        companyId,
        fromStatus: application.status,
        toStatus: 'WITHDRAWN',
        actionByUserId: userId,
        remarks: dto.reason,
      },
    });

    if (dto.triggerRefund) {
      this.eventEmitter.emit('admission.withdrawn.refund.requested', {
        applicationId,
        companyId,
      });
    }

    return updated;
  }

  async bulkImportApplications(
    companyId: string,
    userId: string,
    dto: BulkImportAdmissionApplicationsDto,
  ) {
    const created: string[] = [];
    const skipped: Array<{ applicantName: string; reason: string }> = [];

    for (const row of dto.applications) {
      try {
        const application = await this.createAdmissionApplication(
          companyId,
          row as any,
          userId,
        );
        created.push(application.id);
      } catch (error: any) {
        skipped.push({
          applicantName: row.applicantName,
          reason: error?.message || 'Failed to import row',
        });
      }
    }

    return {
      sourceFormat: dto.sourceFormat,
      createdCount: created.length,
      skippedCount: skipped.length,
      created,
      skipped,
    };
  }

  async getAdmissionDashboardFunnel(
    companyId: string,
    academicSessionId?: string,
  ) {
    const where = {
      companyId,
      academicSessionId: academicSessionId || undefined,
    };
    const total = await (this.prisma as any).admissionApplication.count({
      where,
    });
    const enquiry = await (this.prisma as any).admissionApplication.count({
      where: { ...where, status: 'ENQUIRY' },
    });
    const submitted = await (this.prisma as any).admissionApplication.count({
      where: { ...where, status: 'APPLICATION_SUBMITTED' },
    });
    const offered = await (this.prisma as any).admissionApplication.count({
      where: { ...where, status: 'OFFERED' },
    });
    const admitted = await (this.prisma as any).admissionApplication.count({
      where: { ...where, status: 'ADMITTED' },
    });

    const conversionRate =
      enquiry > 0 ? Number(((admitted / enquiry) * 100).toFixed(2)) : 0;
    return {
      total,
      enquiry,
      submitted,
      offered,
      admitted,
      conversionRate,
    };
  }

  private async queueStageCommunication(
    companyId: string,
    applicationId: string,
    stage: string,
    recipient: string | null,
  ) {
    if (!recipient) return;
    await (this.prisma as any).admissionCommunication.create({
      data: {
        id: uuidv4(),
        companyId,
        applicationId,
        channel: recipient.includes('@') ? 'EMAIL' : 'SMS',
        stage,
        recipient,
        subject: `Admission update: ${stage}`,
        message: `Your admission application moved to ${stage}.`,
        status: 'QUEUED',
      },
    });
  }

  private checkScholarshipEligibility(entranceExamScore?: number) {
    const score = Number(entranceExamScore || 0);

    if (score >= 90) return { eligible: true, percent: 25 };
    if (score >= 80) return { eligible: true, percent: 15 };

    return { eligible: false, percent: null as number | null };
  }
}
