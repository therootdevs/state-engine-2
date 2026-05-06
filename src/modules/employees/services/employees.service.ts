import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  CreateFacultyLeaveDto,
  ReviewFacultyLeaveDto,
  CreateFacultyAppraisalDto,
  CreateFacultyPublicationDto,
  UpsertFacultyPayrollDto,
  AddFacultyQualificationDto,
  AddFacultyAvailabilityDto,
  AssignHodTermDto,
  TransferFacultyDto,
  CreateRelievingRecordDto,
  CreateVisitingContractDto,
  AddVisitingPaymentDto,
} from '@/modules/employees/dtos/employee.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { DataScopeService } from '@/common/services/data-scope.service';

@Injectable()
export class EmployeesService {
  constructor(
    private prisma: PrismaService,
    private readonly dataScopeService: DataScopeService,
  ) {}

  private async ensureEmployee(companyId: string, employeeId: string) {
    const employee = await this.prisma.employeeProfile.findUnique({
      where: { id: employeeId },
    });
    if (!employee || employee.companyId !== companyId) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
  }

  private normalizeDepartmentCode(code: string): string {
    return code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  }

  private async getNextEmployeeNumber(
    companyId: string,
    departmentId: string,
  ): Promise<number> {
    const latest = await this.prisma.employeeProfile.findFirst({
      where: { companyId, departmentId },
      orderBy: { employeeNumber: 'desc' },
      select: { employeeNumber: true },
    });

    return (latest?.employeeNumber ?? 0) + 1;
  }

  private formatEmployeeLoginId(
    companyCode: string,
    departmentCode: string,
    employeeNumber: number,
  ): string {
    return `${companyCode}${departmentCode}${String(employeeNumber).padStart(2, '0')}`;
  }

  async getEmployeeIdPreview(companyId: string, departmentId: string) {
    const [company, department] = await Promise.all([
      this.prisma.company.findUnique({
        where: { id: companyId },
        select: { id: true, companyCode: true },
      }),
      this.prisma.department.findUnique({
        where: { id: departmentId },
        select: { id: true, companyId: true, code: true, isActive: true },
      }),
    ]);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (
      !department ||
      department.companyId !== companyId ||
      !department.isActive
    ) {
      throw new NotFoundException('Department not found');
    }

    const nextNumber = await this.getNextEmployeeNumber(
      companyId,
      departmentId,
    );
    const departmentCode = this.normalizeDepartmentCode(department.code);

    return {
      employeeLoginId: this.formatEmployeeLoginId(
        company.companyCode,
        departmentCode,
        nextNumber,
      ),
      nextNumber,
      companyCode: company.companyCode,
      departmentCode,
    };
  }

  async createEmployee(companyId: string, dto: CreateEmployeeDto) {
    const [company, department] = await Promise.all([
      this.prisma.company.findUnique({
        where: { id: companyId },
        select: { id: true, companyCode: true },
      }),
      this.prisma.department.findUnique({
        where: { id: dto.departmentId },
        select: { id: true, companyId: true, code: true, isActive: true },
      }),
    ]);

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (
      !department ||
      department.companyId !== companyId ||
      !department.isActive
    ) {
      throw new NotFoundException('Department not found');
    }

    const departmentCode = this.normalizeDepartmentCode(department.code);
    const nextNumber = await this.getNextEmployeeNumber(
      companyId,
      dto.departmentId,
    );
    const employeeLoginId = this.formatEmployeeLoginId(
      company.companyCode,
      departmentCode,
      nextNumber,
    );
    const email = (
      dto.email || `${employeeLoginId.toLowerCase()}@erp.local`
    ).toLowerCase();
    const roleName = dto.role || 'FACULTY';

    const existingByEmail = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingByEmail) {
      throw new ConflictException('User with this email already exists');
    }

    const existingByLoginId = await this.prisma.employeeProfile.findFirst({
      where: { companyId, employeeLoginId },
      select: { id: true },
    });

    if (existingByLoginId) {
      throw new ConflictException(
        'Generated employee login ID already exists, please retry',
      );
    }

    const role = await this.prisma.role.findFirst({
      where: { companyId, name: roleName },
      select: { id: true, name: true },
    });

    if (!role) {
      throw new NotFoundException(
        `Role ${roleName} not found for this company`,
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const employee = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          id: uuidv4(),
          email,
          password: hashedPassword,
          firstName: dto.firstName,
          lastName: dto.lastName,
          phone: dto.phone,
          companyId,
          isActive: true,
        },
      });

      await tx.userRoleAssignment.create({
        data: {
          id: uuidv4(),
          userId: user.id,
          roleId: role.id,
          companyId,
        },
      });

      return tx.employeeProfile.create({
        data: {
          id: uuidv4(),
          userId: user.id,
          companyId,
          departmentId: dto.departmentId,
          employeeLoginId,
          employeeNumber: nextNumber,
          designation: dto.designation,
          joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : new Date(),
          employmentType: dto.employmentType || 'FULL_TIME',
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
              isActive: true,
              userRoles: {
                include: {
                  role: true,
                },
              },
            },
          },
          department: {
            include: {
              branch: true,
            },
          },
        },
      });
    });

    return {
      ...employee,
      generatedPasswordPolicy:
        'Password is the one entered by admin during employee creation',
    };
  }

  async getEmployeesForCompany(
    companyId: string,
    skip = 0,
    take = 20,
    search?: string,
    departmentId?: string,
    isActive?: string,
    requesterUserId?: string,
  ) {
    const activeFlag =
      isActive === 'true' ? true : isActive === 'false' ? false : undefined;

    const where: any = {
      companyId,
      ...(departmentId ? { departmentId } : {}),
      ...(typeof activeFlag === 'boolean' ? { isActive: activeFlag } : {}),
      ...(search
        ? {
            OR: [
              { employeeLoginId: { contains: search, mode: 'insensitive' } },
              { designation: { contains: search, mode: 'insensitive' } },
              {
                user: {
                  OR: [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                  ],
                },
              },
            ],
          }
        : {}),
    };

    if (requesterUserId) {
      const scope = await this.dataScopeService.getScope(
        companyId,
        requesterUserId,
        'employees',
      );
      if (scope === 'SELF') {
        const requester = await this.prisma.user.findUnique({
          where: { id: requesterUserId },
          select: { employeeProfile: { select: { id: true } } },
        });
        where.id = requester?.employeeProfile?.id || '__none__';
      } else if (scope === 'DEPARTMENT') {
        const requester = await this.prisma.user.findUnique({
          where: { id: requesterUserId },
          select: { employeeProfile: { select: { departmentId: true } } },
        });
        where.departmentId = requester?.employeeProfile?.departmentId || '__none__';
      }
    }

    return this.prisma.employeeProfile.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            isActive: true,
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        },
        department: {
          include: {
            branch: true,
          },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getEmployeesCountForCompany(
    companyId: string,
    search?: string,
    departmentId?: string,
    isActive?: string,
    requesterUserId?: string,
  ) {
    const activeFlag =
      isActive === 'true' ? true : isActive === 'false' ? false : undefined;

    const where: any = {
      companyId,
      ...(departmentId ? { departmentId } : {}),
      ...(typeof activeFlag === 'boolean' ? { isActive: activeFlag } : {}),
      ...(search
        ? {
            OR: [
              { employeeLoginId: { contains: search, mode: 'insensitive' } },
              { designation: { contains: search, mode: 'insensitive' } },
              {
                user: {
                  OR: [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                  ],
                },
              },
            ],
          }
        : {}),
    };

    if (requesterUserId) {
      const scope = await this.dataScopeService.getScope(
        companyId,
        requesterUserId,
        'employees',
      );
      if (scope === 'SELF') {
        const requester = await this.prisma.user.findUnique({
          where: { id: requesterUserId },
          select: { employeeProfile: { select: { id: true } } },
        });
        where.id = requester?.employeeProfile?.id || '__none__';
      } else if (scope === 'DEPARTMENT') {
        const requester = await this.prisma.user.findUnique({
          where: { id: requesterUserId },
          select: { employeeProfile: { select: { departmentId: true } } },
        });
        where.departmentId =
          requester?.employeeProfile?.departmentId || '__none__';
      }
    }

    return this.prisma.employeeProfile.count({ where });
  }

  async getEmployeeById(employeeId: string, companyId: string) {
    const employee = await this.prisma.employeeProfile.findUnique({
      where: { id: employeeId },
      include: {
        user: {
          include: {
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        },
        department: {
          include: {
            branch: true,
          },
        },
      },
    });

    if (!employee || employee.companyId !== companyId) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async updateEmployee(
    employeeId: string,
    companyId: string,
    dto: UpdateEmployeeDto,
  ) {
    const existing = await this.getEmployeeById(employeeId, companyId);

    if (dto.departmentId && dto.departmentId !== existing.departmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: dto.departmentId },
        select: { id: true, companyId: true, isActive: true },
      });

      if (
        !department ||
        department.companyId !== companyId ||
        !department.isActive
      ) {
        throw new NotFoundException('Department not found');
      }
    }

    if (
      dto.email &&
      dto.email.toLowerCase() !== existing.user.email.toLowerCase()
    ) {
      const emailExists = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
        select: { id: true },
      });
      if (emailExists) {
        throw new ConflictException('User with this email already exists');
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existing.userId },
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          phone: dto.phone,
          email: dto.email?.toLowerCase(),
          isActive:
            typeof dto.isActive === 'boolean' ? dto.isActive : undefined,
        },
      });

      if (dto.role) {
        const role = await tx.role.findFirst({
          where: { companyId, name: dto.role },
          select: { id: true },
        });

        if (!role) {
          throw new NotFoundException(`Role ${dto.role} not found`);
        }

        await tx.userRoleAssignment.deleteMany({
          where: { userId: existing.userId, companyId },
        });
        await tx.userRoleAssignment.create({
          data: {
            id: uuidv4(),
            userId: existing.userId,
            roleId: role.id,
            companyId,
          },
        });
      }

      return tx.employeeProfile.update({
        where: { id: employeeId },
        data: {
          departmentId: dto.departmentId,
          designation: dto.designation,
          joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : undefined,
          employmentType: dto.employmentType,
          isActive:
            typeof dto.isActive === 'boolean' ? dto.isActive : undefined,
        },
        include: {
          user: {
            include: {
              userRoles: {
                include: {
                  role: true,
                },
              },
            },
          },
          department: {
            include: {
              branch: true,
            },
          },
        },
      });
    });

    return updated;
  }

  async updateEmployeeStatus(
    employeeId: string,
    companyId: string,
    isActive: boolean,
  ) {
    return this.updateEmployee(employeeId, companyId, { isActive });
  }

  async getEmployeeStats(companyId: string) {
    const [total, active, inactive, byType] = await Promise.all([
      this.prisma.employeeProfile.count({ where: { companyId } }),
      this.prisma.employeeProfile.count({
        where: { companyId, isActive: true },
      }),
      this.prisma.employeeProfile.count({
        where: { companyId, isActive: false },
      }),
      this.prisma.employeeProfile.groupBy({
        by: ['employmentType'],
        where: { companyId },
        _count: { _all: true },
      }),
    ]);

    return {
      total,
      active,
      inactive,
      byEmploymentType: byType.map((row) => ({
        type: row.employmentType,
        count: row._count._all,
      })),
    };
  }

  async createFacultyLeaveRequest(
    companyId: string,
    employeeProfileId: string,
    dto: CreateFacultyLeaveDto,
  ) {
    await this.ensureEmployee(companyId, employeeProfileId);
    return (this.prisma as any).facultyLeaveRequest.create({
      data: {
        id: uuidv4(),
        companyId,
        employeeProfileId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason,
      },
    });
  }

  async reviewFacultyLeaveRequest(
    companyId: string,
    requestId: string,
    reviewerUserId: string,
    dto: ReviewFacultyLeaveDto,
  ) {
    const request = await (this.prisma as any).facultyLeaveRequest.findFirst({
      where: { id: requestId, companyId },
    });
    if (!request) throw new NotFoundException('Faculty leave request not found');
    return (this.prisma as any).facultyLeaveRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        reviewedByUserId: reviewerUserId,
        reviewRemark: dto.reviewRemark ?? null,
      },
    });
  }

  async getFacultyWorkload(companyId: string, employeeProfileId: string, semesterId?: string) {
    const employee = await this.ensureEmployee(companyId, employeeProfileId);
    const faculty = await (this.prisma as any).facultyMaster.findFirst({
      where: { companyId, employeeProfileId: employee.id, isActive: true },
    });
    if (!faculty) throw new NotFoundException('Faculty profile not found');

    const assignments = await (this.prisma as any).subjectFacultyAssignment.findMany({
      where: {
        companyId,
        facultyMasterId: faculty.id,
        semesterId: semesterId || undefined,
        isActive: true,
      },
      include: { section: true, subject: true },
    });
    const slots = await this.prisma.timetableSlot.findMany({
      where: { companyId, facultyMasterId: faculty.id },
    });
    const assignedHoursPerWeek = slots.reduce((acc, s) => {
      const [sh, sm] = s.startTime.split(':').map(Number);
      const [eh, em] = s.endTime.split(':').map(Number);
      return acc + (eh * 60 + em - (sh * 60 + sm)) / 60;
    }, 0);

    const snapshot = await (this.prisma as any).facultyWorkloadSnapshot.create({
      data: {
        id: uuidv4(),
        companyId,
        employeeProfileId,
        facultyMasterId: faculty.id,
        semesterId: semesterId ?? null,
        assignedHoursPerWeek,
        actualHoursPerWeek: assignedHoursPerWeek,
      },
    });
    return { snapshot, assignmentsCount: assignments.length, assignments };
  }

  async createFacultyAppraisal(companyId: string, reviewerUserId: string, dto: CreateFacultyAppraisalDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).facultyAppraisal.create({
      data: { id: uuidv4(), companyId, reviewedByUserId: reviewerUserId, ...dto },
    });
  }

  async addFacultyPublication(companyId: string, dto: CreateFacultyPublicationDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).facultyPublication.create({
      data: {
        id: uuidv4(),
        companyId,
        employeeProfileId: dto.employeeProfileId,
        title: dto.title,
        publicationType: dto.publicationType,
        publisher: dto.publisher,
        publishedOn: dto.publishedOn ? new Date(dto.publishedOn) : null,
        doi: dto.doi,
      },
    });
  }

  async upsertFacultyPayroll(companyId: string, dto: UpsertFacultyPayrollDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).facultyPayrollProfile.upsert({
      where: { employeeProfileId: dto.employeeProfileId },
      update: dto,
      create: { id: uuidv4(), companyId, ...dto },
    });
  }

  async addFacultyQualification(companyId: string, dto: AddFacultyQualificationDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).facultyQualificationDocument.create({
      data: { id: uuidv4(), companyId, ...dto },
    });
  }

  async addFacultyAvailability(companyId: string, dto: AddFacultyAvailabilityDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).facultyAvailabilityBlock.create({
      data: {
        id: uuidv4(),
        companyId,
        employeeProfileId: dto.employeeProfileId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason,
      },
    });
  }

  async assignHodTerm(companyId: string, dto: AssignHodTermDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    const department = await this.prisma.department.findUnique({ where: { id: dto.departmentId } });
    if (!department || department.companyId !== companyId) {
      throw new NotFoundException('Department not found');
    }
    await (this.prisma as any).departmentHodTerm.updateMany({
      where: { companyId, departmentId: dto.departmentId, isActive: true },
      data: { isActive: false },
    });
    return (this.prisma as any).departmentHodTerm.create({
      data: {
        id: uuidv4(),
        companyId,
        departmentId: dto.departmentId,
        employeeProfileId: dto.employeeProfileId,
        termStartDate: new Date(dto.termStartDate),
        termEndDate: dto.termEndDate ? new Date(dto.termEndDate) : null,
        isActive: true,
      },
    });
  }

  async transferFaculty(
    companyId: string,
    employeeProfileId: string,
    transferredByUserId: string,
    dto: TransferFacultyDto,
  ) {
    const employee = await this.ensureEmployee(companyId, employeeProfileId);
    const department = await this.prisma.department.findUnique({ where: { id: dto.toDepartmentId } });
    if (!department || department.companyId !== companyId) throw new NotFoundException('Department not found');
    const result = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.employeeProfile.update({
        where: { id: employeeProfileId },
        data: { departmentId: dto.toDepartmentId },
      });
      const history = await (tx as any).facultyTransferHistory.create({
        data: {
          id: uuidv4(),
          companyId,
          employeeProfileId,
          fromDepartmentId: employee.departmentId,
          toDepartmentId: dto.toDepartmentId,
          reason: dto.reason,
          transferredByUserId,
        },
      });
      return { updated, history };
    });
    return result;
  }

  async createRelievingRecord(companyId: string, employeeProfileId: string, dto: CreateRelievingRecordDto) {
    await this.ensureEmployee(companyId, employeeProfileId);
    return (this.prisma as any).facultyRelievingRecord.upsert({
      where: { employeeProfileId },
      update: {
        relievingDate: new Date(dto.relievingDate),
        reason: dto.reason ?? null,
        fnfSettlementAmount: dto.fnfSettlementAmount ?? null,
        fnfSettlementStatus: dto.fnfSettlementStatus ?? null,
      },
      create: {
        id: uuidv4(),
        companyId,
        employeeProfileId,
        relievingDate: new Date(dto.relievingDate),
        reason: dto.reason ?? null,
        fnfSettlementAmount: dto.fnfSettlementAmount ?? null,
        fnfSettlementStatus: dto.fnfSettlementStatus ?? null,
      },
    });
  }

  async createVisitingContract(companyId: string, dto: CreateVisitingContractDto) {
    await this.ensureEmployee(companyId, dto.employeeProfileId);
    return (this.prisma as any).visitingFacultyContract.create({
      data: {
        id: uuidv4(),
        companyId,
        employeeProfileId: dto.employeeProfileId,
        sessionId: dto.sessionId ?? null,
        contractStartDate: new Date(dto.contractStartDate),
        contractEndDate: new Date(dto.contractEndDate),
        sessionRate: dto.sessionRate,
        maxSessions: dto.maxSessions ?? null,
      },
    });
  }

  async addVisitingPayment(companyId: string, contractId: string, dto: AddVisitingPaymentDto) {
    const contract = await (this.prisma as any).visitingFacultyContract.findFirst({
      where: { id: contractId, companyId },
    });
    if (!contract) throw new NotFoundException('Visiting contract not found');
    const amount = dto.amount ?? contract.sessionRate * dto.sessionsCount;
    return (this.prisma as any).visitingFacultyPayment.create({
      data: {
        id: uuidv4(),
        companyId,
        contractId,
        sessionDate: new Date(dto.sessionDate),
        sessionsCount: dto.sessionsCount,
        amount,
      },
    });
  }

  async detectFacultyTimetableConflicts(companyId: string, facultyMasterId: string) {
    const slots = await this.prisma.timetableSlot.findMany({
      where: { companyId, facultyMasterId },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    const conflicts: any[] = [];
    for (let i = 0; i < slots.length; i += 1) {
      for (let j = i + 1; j < slots.length; j += 1) {
        if (slots[i].dayOfWeek !== slots[j].dayOfWeek) break;
        if (slots[i].endTime > slots[j].startTime && slots[i].startTime < slots[j].endTime) {
          conflicts.push({ slotA: slots[i].id, slotB: slots[j].id, dayOfWeek: slots[i].dayOfWeek });
        }
      }
    }
    return { facultyMasterId, conflictCount: conflicts.length, conflicts };
  }

  async getFacultySelfServicePortal(companyId: string, userId: string) {
    const employee = await this.prisma.employeeProfile.findFirst({
      where: { companyId, userId, isActive: true },
    });
    if (!employee) throw new NotFoundException('Faculty employee profile not found');

    const faculty = await (this.prisma as any).facultyMaster.findFirst({
      where: { companyId, employeeProfileId: employee.id, isActive: true },
    });
    if (!faculty) throw new NotFoundException('Faculty master profile not found');

    const [assignments, lmsMaterials, timetableSlots] = await Promise.all([
      (this.prisma as any).subjectFacultyAssignment.findMany({
        where: { companyId, facultyMasterId: faculty.id, isActive: true },
        include: { section: true, subject: true, semester: true },
      }),
      (this.prisma as any).lmsMaterial.findMany({
        where: { companyId, facultyMasterId: faculty.id },
        include: { subject: true },
      }),
      this.prisma.timetableSlot.findMany({
        where: { companyId, facultyMasterId: faculty.id },
        include: { subject: true, timetable: { include: { section: true } } },
      }),
    ]);
    return { employee, faculty, assignments, lmsMaterials, timetableSlots };
  }
}
