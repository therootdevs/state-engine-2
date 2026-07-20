import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { AuditService } from '@/common/services/audit.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationType } from '@prisma/client';
import {
  CreateStudentDto,
  UpdateStudentDto,
  TransferStudentDto,
  CreateDefermentDto,
  ReadmissionRequestDto,
  ReviewRequestDto,
  ConvertToAlumniDto,
  IdCardActionDto,
  DisabilityAccommodationDto,
  LinkSiblingDto,
  CreateHealthRecordDto,
  BindAccessDto,
  AddressChangeRequestDto,
  ProfileUpdateRequestDto,
  CreateGrievanceDto,
  ResolveGrievanceDto,
} from '@/modules/students/dtos/student.dto';
import { v4 as uuidv4 } from 'uuid';
import { extname, join } from 'path';
import { StorageService } from '@/common/services/storage.service';
import { MalwareScanService } from '@/common/services/malware-scan.service';
import { FieldEncryptionService } from '@/common/services/field-encryption.service';
import { IdentityGeneratorService } from '@/common/services/identity-generator.service';
import { NotificationsService } from '@/modules/notifications/services/notifications.service';

@Injectable()
export class StudentsService {
  private readonly studyYearOrder = ['FIRST', 'SECOND', 'THIRD', 'FINAL'];

  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private eventEmitter: EventEmitter2,
    private storage: StorageService,
    private malwareScan: MalwareScanService,
    private fieldEncryption: FieldEncryptionService,
    private identityGenerator: IdentityGeneratorService,
    private notificationsService: NotificationsService,
  ) {}

  async createStudent(companyId: string, createStudentDto: CreateStudentDto) {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: createStudentDto.userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    // Check if user already has a student profile
    const existingProfile = await this.prisma.studentProfile.findUnique({
      where: { userId: createStudentDto.userId },
    });

    if (existingProfile) {
      throw new ConflictException('User already has a student profile');
    }

    const [branch, department, program, section, semester] = await Promise.all([
      this.prisma.branch.findUnique({
        where: { id: createStudentDto.branchId },
      }),
      this.prisma.department.findUnique({
        where: { id: createStudentDto.departmentId },
      }),
      createStudentDto.programId
        ? this.prisma.program.findUnique({
            where: { id: createStudentDto.programId },
          })
        : Promise.resolve(null),
      createStudentDto.sectionId
        ? this.prisma.section.findUnique({
            where: { id: createStudentDto.sectionId },
          })
        : Promise.resolve(null),
      createStudentDto.semesterId
        ? this.prisma.semester.findUnique({
            where: { id: createStudentDto.semesterId },
          })
        : Promise.resolve(null),
    ]);

    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }
    if (!department || department.companyId !== companyId) {
      throw new NotFoundException('Department not found');
    }
    if (department.branchId !== createStudentDto.branchId) {
      throw new ConflictException(
        'Selected department does not belong to selected branch',
      );
    }
    if (program) {
      if (program.companyId !== companyId || !program.isActive) {
        throw new NotFoundException('Program not found');
      }
      if (
        program.branchId !== createStudentDto.branchId ||
        program.departmentId !== createStudentDto.departmentId
      ) {
        throw new BadRequestException(
          'Program does not belong to selected branch and department',
        );
      }
    }
    if (section) {
      if (section.companyId !== companyId || !section.isActive) {
        throw new NotFoundException('Section not found');
      }
      if (
        section.branchId !== createStudentDto.branchId ||
        section.departmentId !== createStudentDto.departmentId
      ) {
        throw new BadRequestException(
          'Section does not belong to selected branch and department',
        );
      }
      if (
        createStudentDto.programId &&
        section.programId &&
        section.programId !== createStudentDto.programId
      ) {
        throw new BadRequestException(
          'Section does not belong to selected program',
        );
      }
    }
    if (semester) {
      if (semester.companyId !== companyId || !semester.isActive) {
        throw new NotFoundException('Semester not found');
      }
      if (
        createStudentDto.programId &&
        semester.programId &&
        semester.programId !== createStudentDto.programId
      ) {
        throw new BadRequestException(
          'Semester does not belong to selected program',
        );
      }
      if (
        section?.semesterId &&
        section.semesterId !== createStudentDto.semesterId
      ) {
        throw new BadRequestException(
          'Selected section is mapped to a different semester',
        );
      }
    }

    const initialFeePayment = Number(createStudentDto.initialFeePayment || 0);
    if (initialFeePayment < 0) {
      throw new BadRequestException('Initial fee payment cannot be negative');
    }

    const sectionToken = String(createStudentDto.studentClass || '')
      .trim()
      .split(/[\s-]+/)
      .filter(Boolean)[0];

    // Create student profile with transaction-safe identity generation
    const createdStudent = await this.prisma.$transaction(async (tx) => {
      const generatedIdentity =
        await this.identityGenerator.generateStudentIdentity(
          {
            companyId,
            departmentId: createStudentDto.departmentId,
            sectionCode: section?.sectionCode || sectionToken || undefined,
            admissionDate: new Date(createStudentDto.admissionDate),
            registrationNo: createStudentDto.registrationNo,
            rollNumber: createStudentDto.rollNumber,
          },
          tx,
        );

      if (section) {
        const activeSectionEnrollments = await tx.studentEnrollment.count({
          where: { companyId, sectionId: section.id, isActive: true },
        });
        if (activeSectionEnrollments >= section.capacity) {
          throw new ConflictException('Section capacity reached');
        }
      }

      const created = await tx.studentProfile.create(<any>{
        data: {
          id: uuidv4(),
          userId: createStudentDto.userId,
          registrationNo: generatedIdentity.registrationNo,
          erpLoginId: generatedIdentity.loginUsername,
          branchId: createStudentDto.branchId,
          departmentId: createStudentDto.departmentId,
          programId: createStudentDto.programId,
          companyId,
          dateOfBirth: new Date(createStudentDto.dateOfBirth),
          gender: createStudentDto.gender,
          category: createStudentDto.category,
          admissionRoute: createStudentDto.admissionRoute,
          studyYear: createStudentDto.studyYear,
          studentClass: createStudentDto.studentClass,
          rollNumber: generatedIdentity.rollNumber,
          admissionDate: new Date(createStudentDto.admissionDate),
          aadhaarNumber: this.fieldEncryption.encrypt(
            createStudentDto.aadhaarNumber,
          ),
          bloodGroup: createStudentDto.bloodGroup,
          annualFamilyIncome: createStudentDto.annualFamilyIncome,
          domicileState: createStudentDto.domicileState,
          nationality: createStudentDto.nationality,
          addressLine1: createStudentDto.addressLine1,
          addressLine2: createStudentDto.addressLine2,
          addressCity: createStudentDto.addressCity,
          addressDistrict: createStudentDto.addressDistrict,
          addressState: createStudentDto.addressState,
          addressPincode: createStudentDto.addressPincode,
          addressCountry: createStudentDto.addressCountry,
          fatherName: createStudentDto.fatherName,
          motherName: createStudentDto.motherName,
          guardianName: createStudentDto.guardianName,
          guardianPhone: createStudentDto.guardianPhone,
          emergencyContactName: createStudentDto.emergencyContactName,
          emergencyContactPhone: createStudentDto.emergencyContactPhone,
          previousSchoolName: createStudentDto.previousSchoolName,
          tenthBoard: createStudentDto.tenthBoard,
          tenthPercentage: createStudentDto.tenthPercentage,
          tenthPassingYear: createStudentDto.tenthPassingYear,
          twelfthBoard: createStudentDto.twelfthBoard,
          twelfthPercentage: createStudentDto.twelfthPercentage,
          twelfthPassingYear: createStudentDto.twelfthPassingYear,
          diplomaInstitute: createStudentDto.diplomaInstitute,
          diplomaBoard: createStudentDto.diplomaBoard,
          diplomaPercentage: createStudentDto.diplomaPercentage,
          diplomaPassingYear: createStudentDto.diplomaPassingYear,
          bankAccountHolderName: createStudentDto.bankAccountHolderName,
          bankAccountNumber: this.fieldEncryption.encrypt(
            createStudentDto.bankAccountNumber,
          ),
          bankIfscCode: createStudentDto.bankIfscCode,
          bankName: createStudentDto.bankName,
          bankBranch: createStudentDto.bankBranch,
        },
        include: {
          user: true,
          parentMaps: {
            include: {
              parent: true,
            },
          },
        },
      });

      if (section) {
        await tx.studentEnrollment.create({
          data: {
            id: uuidv4(),
            studentId: created.id,
            sectionId: section.id,
            semesterId:
              createStudentDto.semesterId || section.semesterId || null,
            companyId,
            isActive: true,
          },
        });
      }

      return created;
    });

    // Get default fee for the category
    const feePolicy = await this.prisma.feePolicy.findUnique({
      where: {
        companyId_category: {
          companyId,
          category: createStudentDto.category as any,
        },
      },
    });

    const defaultFeeAmount = feePolicy?.defaultAmount || 0;

    if (initialFeePayment > defaultFeeAmount) {
      throw new BadRequestException(
        `Initial payment (${initialFeePayment}) cannot exceed total fee (${defaultFeeAmount})`,
      );
    }

    // CRITICAL: Emit event to finance module for async handling
    // This DECOUPLES the modules and prevents connection pool exhaustion
    this.eventEmitter.emit('student.created', {
      studentId: createdStudent.id,
      companyId,
      userId: createdStudent.userId,
      erpLoginId: (createdStudent as any).erpLoginId,
      category: createStudentDto.category,
      admissionDate: createStudentDto.admissionDate,
      defaultFeeAmount,
      initialFeePayment,
    });

    return createdStudent;
  }

  async getStudent(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique(<any>{
      where: { id: studentId },
      include: {
        user: true,
        parentMaps: {
          include: {
            parent: {
              include: {
                user: true,
              },
            },
          },
        },
        enrollments: {
          include: {
            section: true,
          },
        },
      },
    });

    if (
      !student ||
      student.companyId !== companyId ||
      !(student as any).isActive
    ) {
      throw new NotFoundException('Student not found');
    }

    (student as any).aadhaarNumber = this.fieldEncryption.mask(
      this.fieldEncryption.decrypt((student as any).aadhaarNumber),
    );
    (student as any).bankAccountNumber = this.fieldEncryption.mask(
      this.fieldEncryption.decrypt((student as any).bankAccountNumber),
    );
    return student;
  }

  async getStudentByUserId(userId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findFirst(<any>{
      where: {
        userId,
        companyId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            avatar: true,
            isActive: true,
            lastLogin: true,
            companyId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        department: true,
        branch: true,
        enrollments: {
          where: { isActive: true },
          include: {
            section: {
              include: {
                sectionSubjects: {
                  include: {
                    subject: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    return student;
  }

  async getStudentsForCompany(
    companyId: string,
    skip = 0,
    take = 10,
    search?: string,
    filters?: {
      sectionId?: string;
      departmentId?: string;
      studyYear?: string;
      admissionRoute?: string;
      isActive?: string;
    },
  ) {
    return this.prisma.studentProfile.findMany(<any>{
      where: this.buildStudentListWhere(companyId, search, filters),
      include: {
        user: true,
        department: true,
        enrollments: {
          include: {
            section: {
              include: {
                department: true,
              },
            },
          },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStudentsCountForCompany(
    companyId: string,
    search?: string,
    filters?: {
      sectionId?: string;
      departmentId?: string;
      studyYear?: string;
      admissionRoute?: string;
      isActive?: string;
    },
  ): Promise<number> {
    return this.prisma.studentProfile.count(<any>{
      where: this.buildStudentListWhere(companyId, search, filters),
    });
  }

  async updateStudent(
    studentId: string,
    companyId: string,
    updateStudentDto: UpdateStudentDto,
  ) {
    // Validate student exists
    await this.getStudent(studentId, companyId);

    const patch: any = { ...updateStudentDto };
    if ((updateStudentDto as any).aadhaarNumber) {
      patch.aadhaarNumber = this.fieldEncryption.encrypt(
        (updateStudentDto as any).aadhaarNumber,
      );
    }
    if ((updateStudentDto as any).bankAccountNumber) {
      patch.bankAccountNumber = this.fieldEncryption.encrypt(
        (updateStudentDto as any).bankAccountNumber,
      );
    }

    return this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: patch,
      include: {
        user: true,
        parentMaps: true,
      },
    });
  }

  async promoteStudent(
    studentId: string,
    companyId: string,
    userId: string,
    reason?: string,
  ) {
    const student = await this.getStudent(studentId, companyId);
    const currentYear = String((student as any).studyYear || '');
    const nextYear = this.getNextStudyYear(currentYear);

    if (!nextYear) {
      throw new BadRequestException(
        `Student ${student.registrationNo} is already in FINAL year and cannot be promoted further.`,
      );
    }

    const updated = await this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: {
        studyYear: nextYear,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'PROMOTE_STUDENT',
      entity: 'StudentProfile',
      entityId: studentId,
      oldValues: { studyYear: currentYear },
      newValues: { studyYear: nextYear, reason: reason || null },
    });

    return {
      id: updated.id,
      registrationNo: updated.registrationNo,
      previousStudyYear: currentYear,
      promotedTo: nextYear,
    };
  }

  async bulkPromoteStudents(
    companyId: string,
    userId: string,
    studentIds: string[],
    skipFinalYearStudents = true,
    reason?: string,
  ) {
    const uniqueStudentIds = Array.from(new Set(studentIds));
    if (uniqueStudentIds.length === 0) {
      throw new BadRequestException('No students provided for promotion');
    }

    const students = await this.prisma.studentProfile.findMany({
      where: {
        id: { in: uniqueStudentIds },
        companyId,
        isActive: true,
      } as any,
      select: {
        id: true,
        registrationNo: true,
        studyYear: true,
      },
    });

    const foundIds = new Set(students.map((s) => s.id));
    const missingStudentIds = uniqueStudentIds.filter(
      (id) => !foundIds.has(id),
    );

    const promoted: Array<{
      id: string;
      registrationNo: string;
      previousStudyYear: string;
      promotedTo: string;
    }> = [];
    const skipped: Array<{ id: string; reason: string }> = [];

    for (const student of students) {
      const currentYear = String((student as any).studyYear || '');
      const nextYear = this.getNextStudyYear(currentYear);

      if (!nextYear) {
        if (skipFinalYearStudents) {
          skipped.push({
            id: student.id,
            reason: `Student ${student.registrationNo} is already in FINAL year`,
          });
          continue;
        }

        throw new BadRequestException(
          `Student ${student.registrationNo} is already in FINAL year`,
        );
      }

      const updated = await this.prisma.studentProfile.update(<any>{
        where: { id: student.id },
        data: { studyYear: nextYear },
      });

      await this.audit.log({
        userId,
        companyId,
        action: 'PROMOTE_STUDENT_BULK',
        entity: 'StudentProfile',
        entityId: student.id,
        oldValues: { studyYear: currentYear },
        newValues: { studyYear: nextYear, reason: reason || null },
      });

      promoted.push({
        id: updated.id,
        registrationNo: updated.registrationNo,
        previousStudyYear: currentYear,
        promotedTo: nextYear,
      });
    }

    return {
      requested: uniqueStudentIds.length,
      promotedCount: promoted.length,
      skippedCount: skipped.length + missingStudentIds.length,
      promoted,
      skipped: [
        ...skipped,
        ...missingStudentIds.map((id) => ({
          id,
          reason: 'Student not found or inactive',
        })),
      ],
    };
  }

  async transferStudent(
    studentId: string,
    companyId: string,
    userId: string,
    dto: TransferStudentDto,
  ) {
    const student = await this.getStudent(studentId, companyId);
    const branch = await this.prisma.branch.findUnique({
      where: { id: dto.toBranchId },
    });
    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Target branch not found');
    }

    if (dto.toDepartmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: dto.toDepartmentId },
      });
      if (!department || department.companyId !== companyId) {
        throw new NotFoundException('Target department not found');
      }
      if (department.branchId !== dto.toBranchId) {
        throw new BadRequestException(
          'Target department does not belong to target branch',
        );
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedStudent = await tx.studentProfile.update(<any>{
        where: { id: studentId },
        data: {
          branchId: dto.toBranchId,
          departmentId: dto.toDepartmentId ?? null,
        },
      });

      const transferLog = await (tx as any).studentTransferHistory.create({
        data: {
          id: uuidv4(),
          studentId,
          companyId,
          fromBranchId: student.branchId,
          fromDepartmentId: student.departmentId,
          toBranchId: dto.toBranchId,
          toDepartmentId: dto.toDepartmentId ?? null,
          reason: dto.reason,
          transferredByUserId: userId,
        },
      });

      return { updatedStudent, transferLog };
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'TRANSFER_STUDENT',
      entity: 'StudentProfile',
      entityId: studentId,
      oldValues: {
        branchId: student.branchId,
        departmentId: student.departmentId,
      },
      newValues: {
        branchId: dto.toBranchId,
        departmentId: dto.toDepartmentId ?? null,
        reason: dto.reason ?? null,
      },
    });

    return result;
  }

  async getTransferHistory(studentId: string, companyId: string) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentTransferHistory.findMany({
      where: { studentId, companyId },
      orderBy: { transferredAt: 'desc' },
    });
  }

  async deferStudent(
    studentId: string,
    companyId: string,
    userId: string,
    dto: CreateDefermentDto,
  ) {
    const student = await this.getStudent(studentId, companyId);
    if ((student as any).lifecycleStatus === 'ALUMNI') {
      throw new BadRequestException('Alumni student cannot be deferred');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const deferment = await (tx as any).studentDeferment.create({
        data: {
          id: uuidv4(),
          studentId,
          companyId,
          startDate: new Date(dto.startDate),
          expectedReturnDate: dto.expectedReturnDate
            ? new Date(dto.expectedReturnDate)
            : null,
          reason: dto.reason,
          approvedByUserId: userId,
        },
      });

      const updatedStudent = await tx.studentProfile.update(<any>{
        where: { id: studentId },
        data: { lifecycleStatus: 'DEFERRED' },
      });

      return { deferment, updatedStudent };
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'DEFER_STUDENT',
      entity: 'StudentProfile',
      entityId: studentId,
      oldValues: {
        lifecycleStatus: (student as any).lifecycleStatus || 'ACTIVE',
      },
      newValues: { lifecycleStatus: 'DEFERRED', reason: dto.reason },
    });

    return result;
  }

  async requestReadmission(
    studentId: string,
    companyId: string,
    userId: string,
    dto: ReadmissionRequestDto,
  ) {
    const student = await this.getStudent(studentId, companyId);
    const currentStatus = String((student as any).lifecycleStatus || 'ACTIVE');
    if (!['RUSTICATED', 'DROPPED_OUT', 'DEFERRED'].includes(currentStatus)) {
      throw new BadRequestException(
        'Readmission is only allowed for RUSTICATED, DROPPED_OUT, or DEFERRED students',
      );
    }

    return (this.prisma as any).studentReadmissionRequest.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        previousStatus: currentStatus,
        requestedStatus: 'ACTIVE',
        reason: dto.reason,
        requestedByUserId: userId,
      },
    });
  }

  async reviewReadmission(
    requestId: string,
    companyId: string,
    userId: string,
    dto: ReviewRequestDto,
  ) {
    const request = await (
      this.prisma as any
    ).studentReadmissionRequest.findFirst({
      where: { id: requestId, companyId },
    });
    if (!request) throw new NotFoundException('Readmission request not found');
    if (request.status !== 'PENDING') {
      throw new ConflictException('Request already reviewed');
    }

    const nextStatus =
      dto.decision === 'APPROVED' ? 'ACTIVE' : request.previousStatus;
    const result = await this.prisma.$transaction(async (tx) => {
      const updatedRequest = await (tx as any).studentReadmissionRequest.update(
        {
          where: { id: requestId },
          data: {
            status: dto.decision,
            reviewedByUserId: userId,
            reviewedAt: new Date(),
            reviewRemark: dto.reviewRemark,
          },
        },
      );
      const updatedStudent = await tx.studentProfile.update(<any>{
        where: { id: request.studentId },
        data: { lifecycleStatus: nextStatus },
      });
      return { updatedRequest, updatedStudent };
    });
    return result;
  }

  async convertToAlumni(
    studentId: string,
    companyId: string,
    userId: string,
    dto: ConvertToAlumniDto,
  ) {
    const student = await this.getStudent(studentId, companyId);
    if ((student as any).studyYear !== 'FINAL') {
      throw new BadRequestException(
        'Only FINAL year students can be converted to alumni',
      );
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedStudent = await tx.studentProfile.update(<any>{
        where: { id: studentId },
        data: {
          lifecycleStatus: 'ALUMNI',
          alumniConvertedAt: new Date(dto.graduationDate),
          isActive: false,
        },
      });

      const alumni = await (tx as any).studentAlumni.upsert({
        where: { studentId },
        update: {
          graduationDate: new Date(dto.graduationDate),
          degreeAwarded: dto.degreeAwarded ?? null,
          currentOrganization: dto.currentOrganization ?? null,
          portalEnabled: true,
        },
        create: {
          id: uuidv4(),
          studentId,
          companyId,
          graduationDate: new Date(dto.graduationDate),
          degreeAwarded: dto.degreeAwarded ?? null,
          currentOrganization: dto.currentOrganization ?? null,
          portalEnabled: true,
        },
      });

      return { updatedStudent, alumni };
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CONVERT_STUDENT_TO_ALUMNI',
      entity: 'StudentProfile',
      entityId: studentId,
      oldValues: {
        lifecycleStatus: (student as any).lifecycleStatus || 'ACTIVE',
      },
      newValues: {
        lifecycleStatus: 'ALUMNI',
        graduationDate: dto.graduationDate,
      },
    });

    return result;
  }

  async logIdCardAction(
    studentId: string,
    companyId: string,
    userId: string,
    dto: IdCardActionDto,
  ) {
    await this.getStudent(studentId, companyId);
    const latestCard = await (this.prisma as any).idCardRecord.findFirst({
      where: { companyId, studentId },
      orderBy: { issuedAt: 'desc' },
    });

    const status = dto.actionType === 'REVOKE' ? 'APPROVED' : 'PENDING';
    return (this.prisma as any).studentIdCardActionLog.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        idCardRecordId: latestCard?.id ?? null,
        actionType: dto.actionType,
        reason: dto.reason ?? null,
        requestedByUserId: userId,
        approvedByUserId: dto.actionType === 'REVOKE' ? userId : null,
        status,
      },
    });
  }

  async updateDisabilityAccommodation(
    studentId: string,
    companyId: string,
    userId: string,
    dto: DisabilityAccommodationDto,
  ) {
    await this.getStudent(studentId, companyId);
    const updated = await this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: {
        hasDisability: dto.hasDisability,
        disabilityDetails: dto.disabilityDetails ?? null,
        accommodationNotes: dto.accommodationNotes ?? null,
      },
    });
    await this.audit.log({
      userId,
      companyId,
      action: 'UPDATE_STUDENT_ACCOMMODATION',
      entity: 'StudentProfile',
      entityId: studentId,
      newValues: {
        hasDisability: dto.hasDisability,
        disabilityDetails: dto.disabilityDetails ?? null,
        accommodationNotes: dto.accommodationNotes ?? null,
      },
    });
    return updated;
  }

  async linkSibling(
    studentId: string,
    companyId: string,
    _userId: string,
    dto: LinkSiblingDto,
  ) {
    if (studentId === dto.siblingStudentId) {
      throw new BadRequestException(
        'A student cannot be linked to self as sibling',
      );
    }
    await this.getStudent(studentId, companyId);
    await this.getStudent(dto.siblingStudentId, companyId);

    return (this.prisma as any).studentSiblingLink.create({
      data: {
        id: uuidv4(),
        primaryStudentId: studentId,
        siblingStudentId: dto.siblingStudentId,
        companyId,
        relationType: dto.relationType ?? null,
        notes: dto.notes ?? null,
      },
    });
  }

  async addHealthRecord(
    studentId: string,
    companyId: string,
    userId: string,
    dto: CreateHealthRecordDto,
  ) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentHealthRecord.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        ...dto,
        createdByUserId: userId,
      },
    });
  }

  async getHealthRecords(studentId: string, companyId: string) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentHealthRecord.findMany({
      where: { studentId, companyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async bindAccess(
    studentId: string,
    companyId: string,
    userId: string,
    dto: BindAccessDto,
  ) {
    await this.getStudent(studentId, companyId);
    const updated = await this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: {
        biometricExternalId: dto.biometricExternalId ?? null,
        qrAccessCode: dto.qrAccessCode ?? null,
      },
    });
    await this.audit.log({
      userId,
      companyId,
      action: 'BIND_STUDENT_ACCESS',
      entity: 'StudentProfile',
      entityId: studentId,
      newValues: {
        biometricExternalId: dto.biometricExternalId ?? null,
        qrAccessCode: dto.qrAccessCode ?? null,
      },
    });
    return updated;
  }

  async createAddressChangeRequest(
    studentId: string,
    companyId: string,
    userId: string,
    dto: AddressChangeRequestDto,
  ) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentAddressChangeRequest.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        requestedByUserId: userId,
        targetAddressType: dto.targetAddressType,
        newAddress: dto.newAddress,
      },
    });
  }

  async reviewAddressChangeRequest(
    requestId: string,
    companyId: string,
    userId: string,
    dto: ReviewRequestDto,
  ) {
    const request = await (
      this.prisma as any
    ).studentAddressChangeRequest.findFirst({
      where: { id: requestId, companyId },
    });
    if (!request)
      throw new NotFoundException('Address change request not found');
    if (request.status !== 'PENDING') {
      throw new ConflictException('Request already reviewed');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedRequest = await (
        tx as any
      ).studentAddressChangeRequest.update({
        where: { id: requestId },
        data: {
          status: dto.decision,
          reviewedByUserId: userId,
          reviewedAt: new Date(),
          reviewRemark: dto.reviewRemark ?? null,
        },
      });

      if (dto.decision === 'APPROVED') {
        const addressData = request.newAddress as Record<string, any>;
        const mapped: Record<string, any> = {};
        if (request.targetAddressType === 'CURRENT') {
          mapped.currentAddressLine1 = addressData.addressLine1 ?? null;
          mapped.currentAddressLine2 = addressData.addressLine2 ?? null;
          mapped.currentAddressCity = addressData.addressCity ?? null;
          mapped.currentAddressDistrict = addressData.addressDistrict ?? null;
          mapped.currentAddressState = addressData.addressState ?? null;
          mapped.currentAddressPincode = addressData.addressPincode ?? null;
          mapped.currentAddressCountry = addressData.addressCountry ?? null;
        } else {
          mapped.permanentAddressLine1 = addressData.addressLine1 ?? null;
          mapped.permanentAddressLine2 = addressData.addressLine2 ?? null;
          mapped.permanentAddressCity = addressData.addressCity ?? null;
          mapped.permanentAddressDistrict = addressData.addressDistrict ?? null;
          mapped.permanentAddressState = addressData.addressState ?? null;
          mapped.permanentAddressPincode = addressData.addressPincode ?? null;
          mapped.permanentAddressCountry = addressData.addressCountry ?? null;
        }
        await tx.studentProfile.update(<any>{
          where: { id: request.studentId },
          data: mapped,
        });
      }

      return updatedRequest;
    });
    return result;
  }

  async createProfileUpdateRequest(
    studentId: string,
    companyId: string,
    userId: string,
    dto: ProfileUpdateRequestDto,
  ) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentProfileUpdateRequest.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        requestedByUserId: userId,
        requestedChanges: dto.requestedChanges,
      },
    });
  }

  async reviewProfileUpdateRequest(
    requestId: string,
    companyId: string,
    userId: string,
    dto: ReviewRequestDto,
  ) {
    const request = await (
      this.prisma as any
    ).studentProfileUpdateRequest.findFirst({
      where: { id: requestId, companyId },
    });
    if (!request)
      throw new NotFoundException('Profile update request not found');
    if (request.status !== 'PENDING') {
      throw new ConflictException('Request already reviewed');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updatedRequest = await (
        tx as any
      ).studentProfileUpdateRequest.update({
        where: { id: requestId },
        data: {
          status: dto.decision,
          reviewedByUserId: userId,
          reviewedAt: new Date(),
          reviewRemark: dto.reviewRemark ?? null,
        },
      });

      if (dto.decision === 'APPROVED') {
        await tx.studentProfile.update(<any>{
          where: { id: request.studentId },
          data: request.requestedChanges as Record<string, any>,
        });
      }
      return updatedRequest;
    });
    return result;
  }

  async createGrievance(
    studentId: string,
    companyId: string,
    userId: string,
    dto: CreateGrievanceDto,
  ) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentGrievance.create({
      data: {
        id: uuidv4(),
        studentId,
        companyId,
        title: dto.title,
        description: dto.description,
        submittedByUserId: userId,
      },
    });
  }

  async getGrievances(studentId: string, companyId: string) {
    await this.getStudent(studentId, companyId);
    return (this.prisma as any).studentGrievance.findMany({
      where: { studentId, companyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async resolveGrievance(
    grievanceId: string,
    companyId: string,
    userId: string,
    dto: ResolveGrievanceDto,
  ) {
    const grievance = await (this.prisma as any).studentGrievance.findFirst({
      where: { id: grievanceId, companyId },
    });
    if (!grievance) throw new NotFoundException('Grievance not found');

    return (this.prisma as any).studentGrievance.update({
      where: { id: grievanceId },
      data: {
        status: dto.status,
        assignedToUserId: userId,
        resolutionNotes: dto.resolutionNotes ?? null,
        resolvedAt: dto.status === 'RESOLVED' ? new Date() : null,
      },
    });
  }

  async linkParent(studentId: string, parentId: string, companyId: string) {
    // Validate student exists
    await this.getStudent(studentId, companyId);

    // Check if parent exists
    const parent = await this.prisma.parent.findUnique({
      where: { id: parentId },
    });

    if (!parent || parent.companyId !== companyId) {
      throw new NotFoundException('Parent not found');
    }

    // Check if already linked
    const existingLink = await this.prisma.studentParentMap.findFirst({
      where: {
        studentId,
        parentId,
      },
    });

    if (existingLink) {
      throw new ConflictException('Parent already linked to this student');
    }

    return this.prisma.studentParentMap.create({
      data: {
        id: uuidv4(),
        studentId,
        parentId,
        companyId,
      },
      include: {
        parent: true,
      },
    });
  }

  async unlinkParent(studentId: string, parentId: string, companyId: string) {
    // Validate student exists
    await this.getStudent(studentId, companyId);

    return this.prisma.studentParentMap.deleteMany({
      where: {
        studentId,
        parentId,
      },
    });
  }

  async enrollStudent(studentId: string, sectionId: string, companyId: string) {
    // Validate student exists
    await this.getStudent(studentId, companyId);

    // Check if section exists
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
    });

    if (!section || section.companyId !== companyId) {
      throw new NotFoundException('Section not found');
    }

    // Check if already enrolled
    const existingEnrollment = await this.prisma.studentEnrollment.findFirst({
      where: {
        studentId,
        sectionId,
      },
    });

    if (existingEnrollment) {
      throw new ConflictException('Student already enrolled in this section');
    }

    return this.prisma.studentEnrollment.create({
      data: {
        id: uuidv4(),
        studentId,
        sectionId,
        companyId,
      },
      include: {
        section: true,
      },
    });
  }

  async getStudentEnrollments(studentId: string, companyId: string) {
    // Validate student exists
    await this.getStudent(studentId, companyId);

    return this.prisma.studentEnrollment.findMany({
      where: {
        studentId,
        companyId,
      },
      include: {
        section: {
          include: {
            timetables: true,
          },
        },
      },
    });
  }

  async deleteStudent(studentId: string, companyId: string, userId: string) {
    const student = await this.getStudent(studentId, companyId);

    // Check for financial records
    const [feeDemandsCount, feePaymentsCount, ledgerEntriesCount] =
      await Promise.all([
        this.prisma.feeDemand.count({
          where: { studentId, companyId },
        }),
        this.prisma.feePayment.count({
          where: { studentId, companyId },
        }),
        this.prisma.studentLedger.count({
          where: { studentId, companyId },
        }),
      ]);

    if (feeDemandsCount > 0 || feePaymentsCount > 0 || ledgerEntriesCount > 0) {
      throw new ConflictException(
        `Cannot delete student ${student.registrationNo}: ` +
          `${feeDemandsCount} fee demand(s), ${feePaymentsCount} payment(s), ` +
          `${ledgerEntriesCount} ledger entry(ies) exist.`,
      );
    }

    // Soft delete
    const result = await this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletionReason: 'Student deleted',
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_STUDENT',
      entity: 'StudentProfile',
      entityId: studentId,
      oldValues: student,
      newValues: result,
    });

    return result;
  }
  async restoreStudent(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    if ((student as any).isActive) {
      throw new ConflictException('Student is already active');
    }

    return this.prisma.studentProfile.update(<any>{
      where: { id: studentId },
      data: {
        isActive: true,
        deletedAt: null,
        deletionReason: null,
      },
    });
  }

  async getDeletedStudents(companyId: string, skip = 0, take = 10) {
    return this.prisma.studentProfile.findMany(<any>{
      where: {
        companyId,
        isActive: false,
      },
      include: {
        user: true,
      },
      skip,
      take,
      orderBy: { deletedAt: 'desc' },
    });
  }

  private buildStudentListWhere(
    companyId: string,
    search?: string,
    filters?: {
      sectionId?: string;
      departmentId?: string;
      studyYear?: string;
      admissionRoute?: string;
      isActive?: string;
    },
  ) {
    const normalizedSearch = search?.trim();
    const where: any = {
      companyId,
      isActive: filters?.isActive === 'false' ? false : true,
    };

    if (filters?.departmentId) {
      where.departmentId = filters.departmentId;
    }

    if (filters?.studyYear) {
      where.studyYear = filters.studyYear;
    }

    if (filters?.admissionRoute) {
      where.admissionRoute = filters.admissionRoute;
    }

    if (filters?.sectionId) {
      where.enrollments = {
        some: {
          sectionId: filters.sectionId,
          isActive: true,
        },
      };
    }

    if (!normalizedSearch) {
      return where;
    }

    where.OR = [
      {
        registrationNo: {
          contains: normalizedSearch,
          mode: 'insensitive',
        },
      },
      {
        studentClass: {
          contains: normalizedSearch,
          mode: 'insensitive',
        },
      },
      {
        user: {
          is: {
            firstName: {
              contains: normalizedSearch,
              mode: 'insensitive',
            },
          },
        },
      },
      {
        user: {
          is: {
            lastName: {
              contains: normalizedSearch,
              mode: 'insensitive',
            },
          },
        },
      },
      {
        user: {
          is: {
            email: {
              contains: normalizedSearch,
              mode: 'insensitive',
            },
          },
        },
      },
    ];

    return where;
  }

  /**
   * Get student profile page data - aggregates all module data
   */
  async getStudentProfilePage(studentId: string, companyId: string) {
    // Get student with user relation
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
      include: { user: true },
    });

    if (
      !student ||
      student.companyId !== companyId ||
      !(student as any).isActive
    ) {
      throw new NotFoundException('Student not found');
    }

    // Get attendance stats
    const [totalAttendance, presentDays] = await Promise.all([
      this.prisma.attendanceRecord.count({
        where: { studentId, companyId },
      }),
      this.prisma.attendanceRecord.count({
        where: { studentId, companyId, status: 'PRESENT' },
      }),
    ]);

    // Get fee status
    const [feeDemands, feePayments, ledgerBalance] = await Promise.all([
      this.prisma.feeDemand.aggregate({
        where: { studentId, companyId },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.feePayment.aggregate({
        where: { studentId, companyId },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.studentLedger.findFirst({
        where: { studentId, companyId },
        orderBy: { transactionDate: 'desc' },
      }),
    ]);

    // Get exam results
    const results = await this.prisma.result.findMany({
      where: { studentId, companyId },
      include: { exam: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Get enrollments (current sections)
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: { studentId, isActive: true },
      include: { section: { include: { department: true } } },
    });

    const attendancePercentage =
      totalAttendance > 0 ? (presentDays / totalAttendance) * 100 : 0;
    const totalFeeAmount = feeDemands._sum.amount || 0;
    const totalPaidAmount = feePayments._sum.amount || 0;
    const outstandingFee = totalFeeAmount - totalPaidAmount;

    return {
      student: {
        id: student.id,
        name: `${student.user.firstName} ${student.user.lastName}`,
        email: student.user.email,
        registrationNo: student.registrationNo,
        admissionDate: student.admissionDate,
        avatar: student.user.avatar,
        currentSections: enrollments,
      },
      attendance: {
        percentage: Math.round(attendancePercentage * 100) / 100,
        presentDays,
        totalDays: totalAttendance,
        status:
          attendancePercentage >= 75
            ? 'GOOD'
            : attendancePercentage >= 60
              ? 'WARNING'
              : 'CRITICAL',
      },
      finance: {
        totalDemanded: totalFeeAmount,
        totalPaid: totalPaidAmount,
        outstanding: outstandingFee,
        paymentStatus:
          outstandingFee === 0
            ? 'PAID'
            : outstandingFee > 0
              ? 'PENDING'
              : 'OVERPAID',
        lastTransaction: ledgerBalance,
        demandCount: feeDemands._count || 0,
        paymentCount: feePayments._count || 0,
      },
      academics: {
        recentExams: results,
        averageScore:
          results.length > 0
            ? results.reduce((sum, r) => sum + r.marksObtained, 0) /
              results.length
            : 0,
      },
    };
  }

  /**
   * Get attendance statistics
   */
  async getStudentAttendanceStats(studentId: string, companyId: string) {
    await this.getStudent(studentId, companyId);

    const records = await this.prisma.attendanceRecord.groupBy({
      by: ['status'],
      where: { studentId, companyId },
      _count: true,
    });

    const byDate = await this.prisma.attendanceRecord.findMany({
      where: { studentId, companyId },
      orderBy: { recordedAt: 'desc' },
      take: 30,
    });

    return { summary: records, recent: byDate };
  }

  /**
   * Get fee status and transactions
   */
  async getStudentFeeStatus(studentId: string, companyId: string) {
    await this.getStudent(studentId, companyId);

    const [demands, payments, ledger] = await Promise.all([
      this.prisma.feeDemand.findMany({
        where: { studentId, companyId },
        orderBy: { dueDate: 'desc' },
      }),
      this.prisma.feePayment.findMany({
        where: { studentId, companyId },
        orderBy: { paymentDate: 'desc' },
      }),
      this.prisma.studentLedger.findMany({
        where: { studentId, companyId },
        orderBy: { transactionDate: 'desc' },
      }),
    ]);

    return { demands, payments, ledger };
  }

  async uploadStudentPhoto(
    studentId: string,
    companyId: string,
    file: any,
    userId?: string,
  ) {
    const student = await this.getStudent(studentId, companyId);
    const stored = await this.storeStudentFile(
      studentId,
      companyId,
      'PROFILE_PHOTO',
      file,
      userId,
    );

    await this.prisma.studentProfile.update({
      where: { id: studentId },
      data: <any>{ photoDocumentId: stored.id },
    });

    await this.prisma.user.update({
      where: { id: student.userId },
      data: { avatar: `/uploads/${stored.storageKey}` },
    });

    return {
      documentId: stored.id,
      documentType: stored.documentType,
      fileName: stored.fileName,
      fileUrl: `/uploads/${stored.storageKey}`,
      mimeType: stored.mimeType,
      fileSizeBytes: stored.fileSizeBytes,
    };
  }

  async uploadStudentDocument(
    studentId: string,
    companyId: string,
    documentType: string,
    file: any,
    userId?: string,
  ) {
    const stored = await this.storeStudentFile(
      studentId,
      companyId,
      documentType,
      file,
      userId,
    );

    const updateData: any = {};

    switch (documentType.toUpperCase()) {
      case 'CASTE':
        updateData.casteCertificateUrl = `/uploads/${stored.storageKey}`;
        break;

      case 'DOMICILE':
        updateData.domicileCertificateUrl = `/uploads/${stored.storageKey}`;
        break;

      case 'INCOME':
        updateData.incomeCertificateUrl = `/uploads/${stored.storageKey}`;
        break;

      case 'AADHAAR':
        updateData.aadhaarCardUrl = `/uploads/${stored.storageKey}`;
        break;
    }

    if (Object.keys(updateData).length > 0) {
      await this.prisma.studentProfile.update({
        where: {
          id: studentId,
        },
        data: updateData,
      });
    }

    return {
      documentId: stored.id,
      documentType: stored.documentType,
      fileName: stored.fileName,
      fileUrl: `/uploads/${stored.storageKey}`,
      mimeType: stored.mimeType,
      fileSizeBytes: stored.fileSizeBytes,
    };
  }

  async verifyDocument(studentId: string, documentType: string) {
    console.log(documentType);
    console.log(typeof documentType);

    const updateData: any = {};

    switch (documentType.toUpperCase()) {
      case 'CASTE':
        updateData.hasCasteCertificate = true;
        break;

      case 'DOMICILE':
        updateData.hasDomicileCertificate = true;
        break;

      case 'INCOME':
        updateData.hasIncomeCertificate = true;
        break;

      case 'AADHAAR':
        updateData.hasAadhaarCard = true;
        break;

      default:
        throw new Error('Invalid document type');
    }

    const updatedStudent = await this.prisma.studentProfile.update({
      where: {
        id: studentId,
      },
      data: updateData,
    });

    await this.notificationsService.createNotification(
      updatedStudent.companyId,
      {
        userId: updatedStudent.userId,

        type: NotificationType.DOCUMENT_VERIFIED,

        title: 'Document Verified',

        message: `${documentType} certificate has been verified successfully.`,

        metadata: JSON.stringify({
          studentId: updatedStudent.id,
          documentType,
        }),
      },
    );

    return updatedStudent;
  }

  private sanitizeFileName(fileName: string) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  private async storeStudentFile(
    studentId: string,
    companyId: string,
    documentType: string,
    file: any,
    userId?: string,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException('File upload is required');
    }

    await this.getStudent(studentId, companyId);

    const safeName = this.sanitizeFileName(file.originalname || 'document.bin');
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = extname(safeName);
    const baseName = safeName.replace(extension, '') || 'document';
    const fileName = `${baseName}-${suffix}${extension}`;
    const relativeDir = join('students', studentId);
    const storageKey = join(relativeDir, fileName).replace(/\\/g, '/');
    await this.malwareScan.scanOrThrow(file.buffer, file.originalname);
    await this.storage.saveBuffer(storageKey, file.buffer);

    return this.prisma.document.create({
      data: {
        id: uuidv4(),
        companyId,
        uploadedByUserId: userId,
        studentId,
        entityType: 'STUDENT',
        entityId: studentId,
        documentType,
        fileName,
        mimeType: file.mimetype,
        fileSizeBytes: file.size,
        storageKey,
      },
    });
  }

  private getNextStudyYear(currentYear: string): string | null {
    const normalizedYear = currentYear?.toUpperCase();
    const currentIndex = this.studyYearOrder.indexOf(normalizedYear);

    if (currentIndex < 0 || currentIndex >= this.studyYearOrder.length - 1) {
      return null;
    }

    return this.studyYearOrder[currentIndex + 1];
  }

  async getPendingDocuments() {
    const students = (await this.prisma.studentProfile.findMany({
      where: {
        OR: [
          {
            casteCertificateUrl: {
              not: null,
            },
            hasCasteCertificate: false,
          },

          {
            domicileCertificateUrl: {
              not: null,
            },
            hasDomicileCertificate: false,
          },

          {
            incomeCertificateUrl: {
              not: null,
            },
            hasIncomeCertificate: false,
          },

          {
            aadhaarCardUrl: {
              not: null,
            },
            hasAadhaarCard: false,
          },
        ],
      },
      include: {
        user: true,
      },
    } as any)) as any[];

    return students.map((student) => {
      const pendingDocuments: {
        type: string;
        url: string;
      }[] = [];

      if (student.casteCertificateUrl && !student.hasCasteCertificate) {
        pendingDocuments.push({
          type: 'CASTE',
          url: student.casteCertificateUrl,
        });
      }

      if (student.domicileCertificateUrl && !student.hasDomicileCertificate) {
        pendingDocuments.push({
          type: 'DOMICILE',
          url: student.domicileCertificateUrl,
        });
      }

      if (student.incomeCertificateUrl && !student.hasIncomeCertificate) {
        pendingDocuments.push({
          type: 'INCOME',
          url: student.incomeCertificateUrl,
        });
      }

      if (student.aadhaarCardUrl && !student.hasAadhaarCard) {
        pendingDocuments.push({
          type: 'AADHAAR',
          url: student.aadhaarCardUrl,
        });
      }

      return {
        studentId: student.id,
        registrationNo: student.registrationNo,
        studentName:
          `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.trim(),
        pendingDocuments,
      };
    });
  }
}
