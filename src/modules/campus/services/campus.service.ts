import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '@/common/database/prisma.service';
import {
  AddFeedbackQuestionDto,
  AddInventoryLogDto,
  ApplyTnpJobDto,
  CreateCertificateRequestDto,
  CreateFeedbackFormDto,
  CreateHostelAllocationDto,
  CreateHostelBlockDto,
  CreateHostelRoomDto,
  CreateIdCardTemplateDto,
  CreateInventoryItemDto,
  CreateLmsMaterialDto,
  CreateMentorAssignmentDto,
  CreateTnpJobDto,
  CreateLeaveRequestDto,
  ReviewLeaveRequestDto,
  ReviewCertificateRequestDto,
  SubmitFeedbackDto,
  VerifyCertificateOtpDto,
} from '@/modules/campus/dtos/campus.dto';

@Injectable()
export class CampusService {
  constructor(private prisma: PrismaService) {}

  async createFeedbackForm(
    companyId: string,
    dto: CreateFeedbackFormDto,
    userId: string,
  ) {
    return (this.prisma as any).feedbackForm.create({
      data: {
        id: uuidv4(),
        companyId,
        title: dto.title,
        description: dto.description,
        feedbackType: dto.feedbackType || 'INSTITUTION',
        isAnonymous: dto.isAnonymous ?? true,
        targetDepartmentId: dto.targetDepartmentId,
        targetSectionId: dto.targetSectionId,
        createdByUserId: userId,
      },
      include: { questions: true },
    });
  }

  async listFeedbackForms(companyId: string) {
    return (this.prisma as any).feedbackForm.findMany({
      where: { companyId },
      include: { questions: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addFeedbackQuestion(
    companyId: string,
    formId: string,
    dto: AddFeedbackQuestionDto,
  ) {
    const form = await (this.prisma as any).feedbackForm.findUnique({
      where: { id: formId },
    });
    if (!form || form.companyId !== companyId)
      throw new NotFoundException('Feedback form not found');

    return (this.prisma as any).feedbackQuestion.create({
      data: {
        id: uuidv4(),
        companyId,
        formId,
        questionText: dto.questionText,
        questionType: dto.questionType || 'RATING',
        isRequired: dto.isRequired ?? true,
        options: dto.options,
      },
    });
  }

  async submitFeedback(
    companyId: string,
    formId: string,
    dto: SubmitFeedbackDto,
  ) {
    const form = await (this.prisma as any).feedbackForm.findUnique({
      where: { id: formId },
    });
    if (!form || form.companyId !== companyId || !form.isActive) {
      throw new NotFoundException('Feedback form not found');
    }

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const existing = await (this.prisma as any).feedbackResponse.findFirst({
      where: { companyId, formId, studentId: dto.studentId },
    });
    if (existing) throw new ConflictException('Feedback already submitted');

    return (this.prisma as any).feedbackResponse.create({
      data: {
        id: uuidv4(),
        companyId,
        formId,
        studentId: dto.studentId,
        answers: dto.answers || {},
      },
    });
  }

  async getFeedbackResponses(companyId: string, formId: string) {
    return (this.prisma as any).feedbackResponse.findMany({
      where: { companyId, formId },
      include: {
        studentProfile: { include: { user: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async createLmsMaterial(companyId: string, dto: CreateLmsMaterialDto) {
    let subjectId: string | undefined;
    let subjectCode: string | undefined = dto.subjectCode;
    let subjectName: string | undefined = dto.subjectName;

    if (dto.subjectId) {
      const subject = await this.prisma.subject.findUnique({
        where: { id: dto.subjectId },
      });
      if (!subject || subject.companyId !== companyId || !subject.isActive) {
        throw new NotFoundException('Subject not found');
      }
      subjectId = subject.id;
      subjectCode = subject.code;
      subjectName = subject.name;
    } else if (dto.subjectCode) {
      const subject = await this.prisma.subject.findFirst({
        where: {
          companyId,
          code: dto.subjectCode,
          isActive: true,
        },
      });

      if (subject) {
        subjectId = subject.id;
        subjectCode = subject.code;
        subjectName = subject.name;
      }
    }

    const storageKey = dto.fileUrl;
    const document = await (this.prisma as any).document.create({
      data: {
        id: uuidv4(),
        companyId,
        entityType: 'LMS',
        documentType: dto.materialType || 'NOTE',
        fileName: dto.fileName,
        mimeType: dto.fileMimeType,
        fileSizeBytes: dto.fileSizeBytes,
        storageKey,
      },
    });

    return (this.prisma as any).lmsMaterial.create({
      data: {
        id: uuidv4(),
        companyId,
        title: dto.title,
        description: dto.description,
        materialType: dto.materialType || 'NOTE',
        subjectId,
        documentId: document.id,
        subjectCode,
        subjectName,
        facultyEmployeeId: dto.facultyEmployeeId,
        fileUrl: dto.fileUrl,
        fileName: dto.fileName,
        fileMimeType: dto.fileMimeType,
        fileSizeBytes: dto.fileSizeBytes,
        isPublished: true,
      },
    });
  }

  async listLmsMaterials(companyId: string, subjectCode?: string) {
    let subjectId: string | undefined;
    if (subjectCode) {
      const subject = await this.prisma.subject.findFirst({
        where: {
          companyId,
          code: subjectCode,
        },
      });
      subjectId = subject?.id;
    }

    return (this.prisma as any).lmsMaterial.findMany({
      where: {
        companyId,
        OR: subjectCode
          ? [{ subjectId: subjectId || undefined }, { subjectCode }]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createInventoryItem(companyId: string, dto: CreateInventoryItemDto) {
    return (this.prisma as any).inventoryItem.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        sku: dto.sku,
        category: dto.category,
        unit: dto.unit,
        quantityOnHand: dto.quantityOnHand ?? 0,
        minimumQuantity: dto.minimumQuantity ?? 0,
        location: dto.location,
      },
    });
  }

  async listInventoryItems(companyId: string) {
    return (this.prisma as any).inventoryItem.findMany({
      where: { companyId },
      include: { logs: { take: 5, orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addInventoryLog(
    companyId: string,
    itemId: string,
    dto: AddInventoryLogDto,
    userId: string,
  ) {
    const item = await (this.prisma as any).inventoryItem.findUnique({
      where: { id: itemId },
    });
    if (!item || item.companyId !== companyId)
      throw new NotFoundException('Inventory item not found');

    let nextQuantity = Number(item.quantityOnHand || 0);
    if (dto.transactionType === 'IN') nextQuantity += Number(dto.quantity);
    if (dto.transactionType === 'OUT') nextQuantity -= Number(dto.quantity);
    if (dto.transactionType === 'ADJUSTMENT')
      nextQuantity = Number(dto.quantity);

    if (nextQuantity < 0)
      throw new BadRequestException('Quantity cannot be negative');

    await (this.prisma as any).inventoryItem.update({
      where: { id: itemId },
      data: { quantityOnHand: nextQuantity },
    });

    return (this.prisma as any).inventoryLog.create({
      data: {
        id: uuidv4(),
        companyId,
        itemId,
        transactionType: dto.transactionType,
        quantity: dto.quantity,
        reason: dto.reason,
        referenceNo: dto.referenceNo,
        performedByUserId: userId,
      },
    });
  }

  async assignMentor(companyId: string, dto: CreateMentorAssignmentDto) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const mentor = await (this.prisma as any).employeeProfile.findUnique({
      where: { id: dto.mentorEmployeeId },
    });
    if (!mentor || mentor.companyId !== companyId)
      throw new NotFoundException('Mentor not found');

    await (this.prisma as any).mentorAssignment.updateMany({
      where: { companyId, studentId: dto.studentId, isActive: true },
      data: { isActive: false, endDate: new Date() },
    });

    return (this.prisma as any).mentorAssignment.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        mentorEmployeeId: dto.mentorEmployeeId,
        notes: dto.notes,
        isActive: true,
        startDate: new Date(),
      },
      include: {
        studentProfile: { include: { user: true } },
        mentorEmployee: { include: { user: true } },
      },
    });
  }

  async listMentorAssignments(companyId: string) {
    return (this.prisma as any).mentorAssignment.findMany({
      where: { companyId, isActive: true },
      include: {
        studentProfile: { include: { user: true } },
        mentorEmployee: { include: { user: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createTnpJob(companyId: string, dto: CreateTnpJobDto) {
    return (this.prisma as any).tnpJobPosting.create({
      data: {
        id: uuidv4(),
        companyId,
        title: dto.title,
        companyName: dto.companyName,
        description: dto.description,
        eligibility: dto.eligibility,
        location: dto.location,
        packageLpa: dto.packageLpa,
        applyDeadline: dto.applyDeadline
          ? new Date(dto.applyDeadline)
          : undefined,
        isActive: true,
      },
    });
  }

  async listTnpJobs(companyId: string) {
    return (this.prisma as any).tnpJobPosting.findMany({
      where: { companyId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async applyTnpJob(companyId: string, jobId: string, dto: ApplyTnpJobDto) {
    const job = await (this.prisma as any).tnpJobPosting.findUnique({
      where: { id: jobId },
    });
    if (!job || job.companyId !== companyId || !job.isActive)
      throw new NotFoundException('Job not found');

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const existing = await (this.prisma as any).tnpApplication.findFirst({
      where: { jobId, studentId: dto.studentId, companyId },
    });
    if (existing) throw new ConflictException('Already applied for this job');

    return (this.prisma as any).tnpApplication.create({
      data: {
        id: uuidv4(),
        companyId,
        jobId,
        studentId: dto.studentId,
        resumeUrl: dto.resumeUrl,
        remarks: dto.remarks,
        status: 'APPLIED',
      },
    });
  }

  async listTnpApplications(companyId: string) {
    return (this.prisma as any).tnpApplication.findMany({
      where: { companyId },
      include: {
        job: true,
        studentProfile: { include: { user: true } },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }

  async createHostelBlock(companyId: string, dto: CreateHostelBlockDto) {
    return (this.prisma as any).hostelBlock.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        genderType: dto.genderType,
        totalRooms: dto.totalRooms ?? 0,
        wardenName: dto.wardenName,
        wardenContact: dto.wardenContact,
      },
    });
  }

  async listHostelBlocks(companyId: string) {
    return (this.prisma as any).hostelBlock.findMany({
      where: { companyId },
      include: { rooms: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createHostelRoom(companyId: string, dto: CreateHostelRoomDto) {
    const block = await (this.prisma as any).hostelBlock.findUnique({
      where: { id: dto.blockId },
    });
    if (!block || block.companyId !== companyId)
      throw new NotFoundException('Hostel block not found');

    return (this.prisma as any).hostelRoom.create({
      data: {
        id: uuidv4(),
        companyId,
        blockId: dto.blockId,
        roomNumber: dto.roomNumber,
        capacity: dto.capacity ?? 1,
        roomType: dto.roomType,
      },
    });
  }

  async allocateHostel(companyId: string, dto: CreateHostelAllocationDto) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const room = await (this.prisma as any).hostelRoom.findUnique({
      where: { id: dto.roomId },
    });
    if (!room || room.companyId !== companyId)
      throw new NotFoundException('Hostel room not found');

    if (room.occupiedCount >= room.capacity) {
      throw new BadRequestException('Hostel room is full');
    }

    await (this.prisma as any).hostelRoom.update({
      where: { id: dto.roomId },
      data: { occupiedCount: room.occupiedCount + 1 },
    });

    return (this.prisma as any).hostelAllocation.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        roomId: dto.roomId,
        status: 'ACTIVE',
      },
      include: {
        studentProfile: { include: { user: true } },
        room: { include: { block: true } },
      },
    });
  }

  async listHostelAllocations(companyId: string) {
    return (this.prisma as any).hostelAllocation.findMany({
      where: { companyId, status: 'ACTIVE' },
      include: {
        studentProfile: { include: { user: true } },
        room: { include: { block: true } },
      },
      orderBy: { allottedOn: 'desc' },
    });
  }

  async createCertificateRequest(
    companyId: string,
    dto: CreateCertificateRequestDto,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await bcrypt.hash(otpCode, 10);

    return (this.prisma as any).certificateRequest.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        certificateType: dto.certificateType || 'BONAFIDE',
        purpose: dto.purpose,
        status: 'OTP_PENDING',
        otpCode: otpHash,
        otpVerified: false,
      },
    });
  }

  async sendCertificateOtp(requestId: string, companyId: string) {
    const request = await (this.prisma as any).certificateRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || request.companyId !== companyId)
      throw new NotFoundException('Certificate request not found');

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await bcrypt.hash(otpCode, 10);

    return (this.prisma as any).certificateRequest.update({
      where: { id: requestId },
      data: { otpCode: otpHash, status: 'OTP_PENDING', otpVerified: false },
    });
  }

  async verifyCertificateOtp(
    requestId: string,
    companyId: string,
    dto: VerifyCertificateOtpDto,
  ) {
    const request = await (this.prisma as any).certificateRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || request.companyId !== companyId)
      throw new NotFoundException('Certificate request not found');

    const isValidOtp = request.otpCode
      ? await bcrypt.compare(dto.otpCode, request.otpCode)
      : false;

    if (!isValidOtp) {
      throw new BadRequestException('Invalid OTP');
    }

    return (this.prisma as any).certificateRequest.update({
      where: { id: requestId },
      data: {
        otpVerified: true,
        status: 'SUBMITTED',
      },
    });
  }

  async reviewCertificateRequest(
    requestId: string,
    companyId: string,
    dto: ReviewCertificateRequestDto,
    userId: string,
  ) {
    const request = await (this.prisma as any).certificateRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || request.companyId !== companyId)
      throw new NotFoundException('Certificate request not found');

    if (!request.otpVerified) {
      throw new BadRequestException('OTP verification pending');
    }

    return (this.prisma as any).certificateRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        reviewRemark: dto.reviewRemark,
        approvedByUserId: userId,
      },
    });
  }

  async listCertificateRequests(companyId: string, status?: string) {
    return (this.prisma as any).certificateRequest.findMany({
      where: {
        companyId,
        status: status || undefined,
      },
      include: {
        studentProfile: { include: { user: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async createIdCardTemplate(companyId: string, dto: CreateIdCardTemplateDto) {
    await (this.prisma as any).idCardTemplate.updateMany({
      where: { companyId, isActive: true },
      data: { isActive: false },
    });

    return (this.prisma as any).idCardTemplate.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        headerTitle: dto.headerTitle,
        logoUrl: dto.logoUrl,
        primaryColor: dto.primaryColor,
        secondaryColor: dto.secondaryColor,
        isActive: true,
      },
    });
  }

  async generateIdCard(companyId: string, studentId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
      include: {
        user: true,
        department: true,
        branch: true,
      },
    });

    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');

    const template = await (this.prisma as any).idCardTemplate.findFirst({
      where: { companyId, isActive: true },
      orderBy: { updatedAt: 'desc' },
    });

    const barcodeValue = `ID-${student.registrationNo}-${Date.now()}`;
    const cardData = {
      header: template?.headerTitle || 'College ID Card',
      studentName: `${student.user.firstName} ${student.user.lastName}`,
      registrationNo: student.registrationNo,
      photoUrl: student.user.avatar || null,
      academic: {
        studyYear: student.studyYear,
        class: student.studentClass,
        branch: student.branch?.name,
        department: student.department?.name,
      },
      address: student.branch?.address || null,
      contact: {
        email: student.user.email,
        phone: student.user.phone,
      },
      barcodeValue,
      colors: {
        primary: template?.primaryColor || '#1D4ED8',
        secondary: template?.secondaryColor || '#0F172A',
      },
    };

    return (this.prisma as any).idCardRecord.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId,
        templateId: template?.id,
        barcodeValue,
        cardData,
      },
    });
  }

  async getLatestIdCard(companyId: string, studentId: string) {
    const card = await (this.prisma as any).idCardRecord.findFirst({
      where: { companyId, studentId },
      orderBy: { issuedAt: 'desc' },
    });

    if (!card) throw new NotFoundException('ID card not found');
    return card;
  }

  async createLeaveRequest(
    companyId: string,
    userId: string,
    dto: CreateLeaveRequestDto,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId },
    });

    if (!user) throw new NotFoundException('User not found');

    const userRoleAssignments = await this.prisma.userRoleAssignment.findMany({
      where: { userId, companyId },
      include: { role: true },
    });
    const roleNames = userRoleAssignments
      .map((r) => r.role?.name)
      .filter(Boolean);

    const studentProfile = await this.prisma.studentProfile.findFirst({
      where: { userId, companyId },
    });
    const employeeProfile = await (
      this.prisma as any
    ).employeeProfile.findFirst({
      where: { userId, companyId },
    });

    if (!roleNames.includes(dto.requesterRole)) {
      throw new ForbiddenException(
        `User does not have ${dto.requesterRole} role`,
      );
    }

    if (new Date(dto.endDate) < new Date(dto.startDate)) {
      throw new BadRequestException('End date cannot be before start date');
    }

    if (dto.requesterRole === 'STUDENT' && !studentProfile) {
      throw new BadRequestException(
        'Student profile not found for leave request',
      );
    }

    if (dto.requesterRole === 'FACULTY' && !employeeProfile) {
      throw new BadRequestException(
        'Employee profile not found for leave request',
      );
    }

    return (this.prisma as any).leaveRequest.create({
      data: {
        id: uuidv4(),
        companyId,
        requesterUserId: userId,
        requesterRole: dto.requesterRole,
        targetStudentId:
          dto.requesterRole === 'STUDENT' ? studentProfile?.id : null,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason,
        status: 'PENDING',
      },
    });
  }

  async listLeaveRequests(
    companyId: string,
    userId: string,
    status?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId },
    });

    if (!user) throw new NotFoundException('User not found');

    const userRoleAssignments = await this.prisma.userRoleAssignment.findMany({
      where: { userId, companyId },
      include: { role: true },
    });
    const roleNames = userRoleAssignments
      .map((r) => r.role?.name)
      .filter(Boolean);

    const employeeProfile = await (
      this.prisma as any
    ).employeeProfile.findFirst({
      where: { userId, companyId },
    });

    const isAdmin = roleNames.includes('ADMIN');
    const isHod = roleNames.includes('HOD');
    const isFaculty = roleNames.includes('FACULTY');
    const isStudent = roleNames.includes('STUDENT');
    const departmentId = employeeProfile?.departmentId;

    const baseWhere: any = {
      companyId,
      status: status || undefined,
    };

    if (isAdmin) {
      return (this.prisma as any).leaveRequest.findMany({
        where: baseWhere,
        include: {
          requesterUser: true,
          reviewedByUser: true,
          studentProfile: { include: { user: true, department: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (isHod && departmentId) {
      return (this.prisma as any).leaveRequest.findMany({
        where: {
          ...baseWhere,
          OR: [
            {
              requesterUser: {
                employeeProfile: {
                  departmentId,
                },
              },
            },
            {
              studentProfile: {
                departmentId,
              },
            },
          ],
        },
        include: {
          requesterUser: true,
          reviewedByUser: true,
          studentProfile: { include: { user: true, department: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (isFaculty && departmentId) {
      return (this.prisma as any).leaveRequest.findMany({
        where: {
          ...baseWhere,
          OR: [
            { requesterUserId: userId },
            {
              requesterRole: 'STUDENT',
              studentProfile: {
                departmentId,
              },
            },
          ],
        },
        include: {
          requesterUser: true,
          reviewedByUser: true,
          studentProfile: { include: { user: true, department: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (isStudent) {
      return (this.prisma as any).leaveRequest.findMany({
        where: {
          ...baseWhere,
          requesterUserId: userId,
        },
        include: {
          requesterUser: true,
          reviewedByUser: true,
          studentProfile: { include: { user: true, department: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    throw new ForbiddenException('Role does not have leave access');
  }

  async reviewLeaveRequest(
    companyId: string,
    requestId: string,
    reviewerUserId: string,
    dto: ReviewLeaveRequestDto,
  ) {
    const reviewer = await this.prisma.user.findFirst({
      where: { id: reviewerUserId, companyId },
    });

    if (!reviewer) throw new NotFoundException('Reviewer not found');

    const reviewerRoleAssignments =
      await this.prisma.userRoleAssignment.findMany({
        where: { userId: reviewerUserId, companyId },
        include: { role: true },
      });

    const reviewerEmployee = await (
      this.prisma as any
    ).employeeProfile.findFirst({
      where: { userId: reviewerUserId, companyId },
    });

    const request = await (this.prisma as any).leaveRequest.findFirst({
      where: { id: requestId, companyId },
      include: {
        requesterUser: {
          include: {
            employeeProfile: true,
          },
        },
        studentProfile: true,
      },
    });

    if (!request) throw new NotFoundException('Leave request not found');
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Leave request is already reviewed');
    }

    const roleNames = reviewerRoleAssignments
      .map((r) => r.role?.name)
      .filter(Boolean);
    const isAdmin = roleNames.includes('ADMIN');
    const isHod = roleNames.includes('HOD');
    const isFaculty = roleNames.includes('FACULTY');
    const reviewerDepartmentId = reviewerEmployee?.departmentId;

    if (!isAdmin) {
      if (!reviewerDepartmentId) {
        throw new ForbiddenException(
          'Reviewer department is required for leave approval',
        );
      }

      if (isHod) {
        const requesterDept =
          request.requesterUser?.employeeProfile?.departmentId;
        const studentDept = request.studentProfile?.departmentId;
        const sameDept =
          requesterDept === reviewerDepartmentId ||
          studentDept === reviewerDepartmentId;

        if (!sameDept) {
          throw new ForbiddenException(
            'HOD can review only departmental leaves',
          );
        }
      } else if (isFaculty) {
        if (request.requesterRole !== 'STUDENT') {
          throw new ForbiddenException(
            'Faculty can only review student leave requests',
          );
        }
        if (request.studentProfile?.departmentId !== reviewerDepartmentId) {
          throw new ForbiddenException(
            'Faculty can review only their departmental student leaves',
          );
        }
      } else {
        throw new ForbiddenException('Role does not have leave review access');
      }
    }

    return (this.prisma as any).leaveRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        reviewRemark: dto.reviewRemark,
        reviewedByUserId: reviewerUserId,
      },
    });
  }
}
