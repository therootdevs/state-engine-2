import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { AuditService } from '@/common/services/audit.service';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateSubjectDto,
  UpdateSubjectDto,
  CreateCurriculumDto,
  UpdateCurriculumDto,
  AddCurriculumItemDto,
  CreateSectionDto,
  UpdateSectionDto,
  AssignSectionSubjectsDto,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  CreateProgramDto,
  UpdateProgramDto,
  CreateBranchDto,
  UpdateBranchDto,
  CreateAcademicSessionDto,
  CreateAcademicYearDto,
  UpdateAcademicYearDto,
  CreateSemesterDto,
  UpdateSemesterDto,
  UpdateAcademicSessionLockDto,
  CreateFacultyMasterDto,
  CreateRoomMasterDto,
  AddSubjectPrerequisiteDto,
  CreateSubjectFacultyAssignmentDto,
  ListSubjectFacultyAssignmentsQueryDto,
  CalculateGpaDto,
  ScheduleReExamDto,
  EnforceDetentionDto,
  CreateElectiveSlotGroupDto,
  AssignElectiveSubjectsDto,
  SelectElectiveDto,
  CreateAcademicCalendarEventDto,
  CreateClassCancellationDto,
  CreateInternalMarkDto,
  CreateCoPoMappingDto,
  UpsertBatchProgressionRuleDto,
  EvaluateProgressionDto,
  ShareSubjectDto,
  CreateSyllabusCoverageDto,
  CreateLecturePlanDto,
} from '@/modules/academics/dtos/academics.dto';

@Injectable()
export class AcademicsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async createAcademicYear(companyId: string, dto: CreateAcademicYearDto) {
    const existing = await this.prisma.academicYear.findFirst({
      where: {
        companyId,
        name: dto.name,
      },
    });

    if (existing) {
      throw new ConflictException('Academic year name already exists');
    }

    if (dto.isActive) {
      await this.prisma.academicYear.updateMany({
        where: { companyId, isActive: true },
        data: { isActive: false },
      });
    }

    return this.prisma.academicYear.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isActive: dto.isActive ?? false,
      },
    });
  }

  async listAcademicYears(companyId: string) {
    return this.prisma.academicYear.findMany({
      where: { companyId },
      orderBy: { startDate: 'desc' },
    });
  }

  async updateAcademicYear(
    academicYearId: string,
    companyId: string,
    dto: UpdateAcademicYearDto,
  ) {
    const academicYear = await this.prisma.academicYear.findUnique({
      where: { id: academicYearId },
    });

    if (!academicYear || academicYear.companyId !== companyId) {
      throw new NotFoundException('Academic year not found');
    }

    if (dto.isActive) {
      await this.prisma.academicYear.updateMany({
        where: {
          companyId,
          id: { not: academicYearId },
          isActive: true,
        },
        data: { isActive: false },
      });
    }

    return this.prisma.academicYear.update({
      where: { id: academicYearId },
      data: {
        name: dto.name,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        isActive: dto.isActive,
      },
    });
  }

  async createSemester(companyId: string, dto: CreateSemesterDto) {
    const academicYear = await this.prisma.academicYear.findUnique({
      where: { id: dto.academicYearId },
    });

    if (!academicYear || academicYear.companyId !== companyId) {
      throw new NotFoundException('Academic year not found');
    }

    const existing = await this.prisma.semester.findFirst({
      where: {
        companyId,
        academicYearId: dto.academicYearId,
        number: dto.number,
      },
    });

    if (existing) {
      throw new ConflictException(
        'Semester number already exists for this academic year',
      );
    }

    if (dto.isActive) {
      await this.prisma.semester.updateMany({
        where: {
          companyId,
          // Global guard: only one active semester per company at a time
          isActive: true,
        },
        data: { isActive: false },
      });
    }

    if (dto.programId) {
      const program = await this.prisma.program.findUnique({
        where: { id: dto.programId },
      });
      if (!program || program.companyId !== companyId || !program.isActive) {
        throw new NotFoundException('Program not found');
      }
    }

    return this.prisma.semester.create({
      data: {
        id: uuidv4(),
        companyId,
        academicYearId: dto.academicYearId,
        programId: dto.programId,
        number: dto.number,
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isActive: dto.isActive ?? false,
      },
      include: {
        academicYear: true,
      },
    });
  }

  async listSemesters(companyId: string, academicYearId?: string) {
    return this.prisma.semester.findMany({
      where: {
        companyId,
        academicYearId: academicYearId || undefined,
      },
      include: {
        academicYear: true,
      },
      orderBy: [{ academicYear: { startDate: 'desc' } }, { number: 'asc' }],
    });
  }

  async updateSemester(
    semesterId: string,
    companyId: string,
    dto: UpdateSemesterDto,
  ) {
    const semester = await this.prisma.semester.findUnique({
      where: { id: semesterId },
    });

    if (!semester || semester.companyId !== companyId) {
      throw new NotFoundException('Semester not found');
    }

    if (dto.isActive) {
      await this.prisma.semester.updateMany({
        where: {
          companyId,
          id: { not: semesterId },
          isActive: true,
        },
        data: { isActive: false },
      });
    }

    if (dto.programId) {
      const program = await this.prisma.program.findUnique({
        where: { id: dto.programId },
      });
      if (!program || program.companyId !== companyId || !program.isActive) {
        throw new NotFoundException('Program not found');
      }
    }

    return this.prisma.semester.update({
      where: { id: semesterId },
      data: {
        programId: dto.programId,
        name: dto.name,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        isActive: dto.isActive,
      },
      include: {
        academicYear: true,
      },
    });
  }

  // SUBJECT METHODS
  async createSubject(companyId: string, createSubjectDto: CreateSubjectDto) {
    const existingCode = await this.prisma.subject.findFirst({
      where: {
        companyId,
        code: createSubjectDto.code,
      },
    });

    if (existingCode) {
      throw new ConflictException('Subject code already exists');
    }

    return this.prisma.subject.create({
      data: {
        id: uuidv4(),
        companyId,
        ...createSubjectDto,
      },
    });
  }

  async getSubject(subjectId: string, companyId: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (
      !subject ||
      subject.companyId !== companyId ||
      !(subject as any).isActive
    ) {
      throw new NotFoundException('Subject not found');
    }

    return subject;
  }

  async getSubjectsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.subject.findMany(<any>{
      where: { companyId, isActive: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSubjectsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.subject.count(<any>{
      where: { companyId, isActive: true },
    });
  }

  async updateSubject(
    subjectId: string,
    companyId: string,
    updateSubjectDto: UpdateSubjectDto,
  ) {
    await this.getSubject(subjectId, companyId);

    return this.prisma.subject.update({
      where: { id: subjectId },
      data: updateSubjectDto,
    });
  }

  async deleteSubject(subjectId: string, companyId: string, userId: string) {
    const subject = await this.getSubject(subjectId, companyId);

    // Check if subject is used in timetable slots
    const timetableCount = await this.prisma.timetableSlot.count({
      where: { subjectId },
    });

    if (timetableCount > 0) {
      throw new ConflictException(
        `Cannot delete subject "${subject.name}": Used in ${timetableCount} timetable slot(s)`,
      );
    }

    // Check if subject has curriculum items
    const curriculumCount = await this.prisma.curriculumItem.count({
      where: { subjectId },
    });

    if (curriculumCount > 0) {
      throw new ConflictException(
        `Cannot delete subject "${subject.name}": Part of ${curriculumCount} curriculum(s)`,
      );
    }

    // Check if subject has exams
    const examCount = await this.prisma.exam.count({
      where: { subjectId },
    });

    if (examCount > 0) {
      throw new ConflictException(
        `Cannot delete subject "${subject.name}": ${examCount} exam(s) exist`,
      );
    }

    // Soft delete
    const result = await this.prisma.subject.update(<any>{
      where: { id: subjectId },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletionReason: 'Subject deletion by admin',
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_SUBJECT',
      entity: 'Subject',
      entityId: subjectId,
      oldValues: subject,
      newValues: result,
    });

    return result;
  }

  // CURRICULUM METHODS
  async createCurriculum(
    companyId: string,
    createCurriculumDto: CreateCurriculumDto,
  ) {
    const existingCode = await this.prisma.curriculum.findFirst({
      where: {
        companyId,
        code: createCurriculumDto.code,
      },
    });

    if (existingCode) {
      throw new ConflictException('Curriculum code already exists');
    }

    return this.prisma.curriculum.create({
      data: {
        id: uuidv4(),
        companyId,
        ...createCurriculumDto,
      },
      include: {
        items: {
          include: {
            subject: true,
          },
        },
      },
    });
  }

  async getCurriculum(curriculumId: string, companyId: string) {
    const curriculum = await this.prisma.curriculum.findUnique({
      where: { id: curriculumId },
      include: {
        items: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!curriculum || curriculum.companyId !== companyId) {
      throw new NotFoundException('Curriculum not found');
    }

    return curriculum;
  }

  async getCurriculumsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.curriculum.findMany({
      where: { companyId },
      include: {
        items: {
          include: {
            subject: true,
          },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCurriculumsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.curriculum.count({
      where: { companyId },
    });
  }

  async updateCurriculum(
    curriculumId: string,
    companyId: string,
    updateCurriculumDto: UpdateCurriculumDto,
  ) {
    await this.getCurriculum(curriculumId, companyId);

    return this.prisma.curriculum.update({
      where: { id: curriculumId },
      data: updateCurriculumDto,
      include: {
        items: {
          include: {
            subject: true,
          },
        },
      },
    });
  }

  async addCurriculumItem(
    curriculumId: string,
    companyId: string,
    addCurriculumItemDto: AddCurriculumItemDto,
  ) {
    await this.getCurriculum(curriculumId, companyId);
    await this.getSubject(addCurriculumItemDto.subjectId, companyId);

    const existingItem = await this.prisma.curriculumItem.findFirst({
      where: {
        curriculumId,
        subjectId: addCurriculumItemDto.subjectId,
      },
    });

    if (existingItem) {
      throw new ConflictException('Subject already in this curriculum');
    }

    return this.prisma.curriculumItem.create({
      data: {
        id: uuidv4(),
        curriculumId,
        ...addCurriculumItemDto,
      },
      include: {
        subject: true,
      },
    });
  }

  async deleteCurriculum(curriculumId: string, companyId: string) {
    await this.getCurriculum(curriculumId, companyId);

    return this.prisma.curriculum.delete({
      where: { id: curriculumId },
    });
  }

  // SECTION METHODS
  async createSection(companyId: string, createSectionDto: CreateSectionDto) {
    const existingCode = await this.prisma.section.findFirst({
      where: {
        companyId,
        sectionCode: createSectionDto.sectionCode,
      },
    });

    if (existingCode) {
      throw new ConflictException('Section code already exists');
    }

    const [branch, department, program, semester, academicYear] =
      await Promise.all([
        this.prisma.branch.findUnique({
          where: { id: createSectionDto.branchId },
        }),
        this.prisma.department.findUnique({
          where: { id: createSectionDto.departmentId },
        }),
        createSectionDto.programId
          ? this.prisma.program.findUnique({
              where: { id: createSectionDto.programId },
            })
          : Promise.resolve(null),
        createSectionDto.semesterId
          ? this.prisma.semester.findUnique({
              where: { id: createSectionDto.semesterId },
            })
          : Promise.resolve(null),
        createSectionDto.academicYearId
          ? this.prisma.academicYear.findUnique({
              where: { id: createSectionDto.academicYearId },
            })
          : Promise.resolve(null),
      ]);

    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }

    if (!department || department.companyId !== companyId) {
      throw new NotFoundException('Department not found');
    }
    if (department.branchId !== createSectionDto.branchId) {
      throw new BadRequestException('Department does not belong to branch');
    }

    if (program) {
      if (program.companyId !== companyId || !program.isActive) {
        throw new NotFoundException('Program not found');
      }
      if (
        program.branchId !== createSectionDto.branchId ||
        program.departmentId !== createSectionDto.departmentId
      ) {
        throw new BadRequestException(
          'Program does not belong to selected branch and department',
        );
      }
    }

    if (semester) {
      if (semester.companyId !== companyId || !semester.isActive) {
        throw new NotFoundException('Semester not found');
      }
      if (
        createSectionDto.programId &&
        semester.programId &&
        semester.programId !== createSectionDto.programId
      ) {
        throw new BadRequestException(
          'Semester does not belong to selected program',
        );
      }
      if (
        createSectionDto.academicYearId &&
        semester.academicYearId !== createSectionDto.academicYearId
      ) {
        throw new BadRequestException(
          'Semester does not belong to selected academic year',
        );
      }
    }

    if (
      academicYear &&
      (academicYear.companyId !== companyId || !academicYear.isActive)
    ) {
      throw new NotFoundException('Academic year not found');
    }

    return this.prisma.section.create({
      data: {
        id: uuidv4(),
        companyId,
        programId: createSectionDto.programId,
        semesterId: createSectionDto.semesterId,
        ...createSectionDto,
      },
      include: {
        branch: true,
        department: true,
        program: true,
        semester: true,
        academicYearRef: true,
      },
    });
  }

  async getSection(sectionId: string, companyId: string) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        sectionSubjects: true,
        enrollments: true,
        timetables: true,
        branch: true,
        department: true,
        program: true,
        semester: true,
        academicYearRef: true,
      },
    });

    if (
      !section ||
      section.companyId !== companyId ||
      !(section as any).isActive
    ) {
      throw new NotFoundException('Section not found');
    }

    return section;
  }

  async getSectionsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.section.findMany(<any>{
      where: { companyId, isActive: true },
      include: {
        sectionSubjects: true,
        branch: true,
        department: true,
        program: true,
        semester: true,
        academicYearRef: true,
        enrollments: true,
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSectionsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.section.count(<any>{
      where: { companyId, isActive: true },
    });
  }

  async updateSection(
    sectionId: string,
    companyId: string,
    updateSectionDto: UpdateSectionDto,
  ) {
    await this.getSection(sectionId, companyId);

    return this.prisma.section.update({
      where: { id: sectionId },
      data: updateSectionDto,
      include: {
        branch: true,
        department: true,
      },
    });
  }

  async getSectionSubjects(sectionId: string, companyId: string) {
    await this.getSection(sectionId, companyId);

    const links = await this.prisma.sectionSubject.findMany({
      where: {
        sectionId,
        companyId,
      },
      include: {
        subject: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return links.map((link) => link.subject);
  }

  async assignSubjectsToSection(
    sectionId: string,
    companyId: string,
    assignSectionSubjectsDto: AssignSectionSubjectsDto,
  ) {
    await this.getSection(sectionId, companyId);

    const subjectIds = assignSectionSubjectsDto.subjectIds || [];

    if (subjectIds.length > 0) {
      const validSubjects = await this.prisma.subject.findMany(<any>{
        where: {
          id: { in: subjectIds },
          companyId,
          isActive: true,
        },
        select: { id: true },
      });

      if (validSubjects.length !== subjectIds.length) {
        throw new BadRequestException(
          'One or more subjects are invalid for this company',
        );
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.sectionSubject.deleteMany({
        where: {
          sectionId,
          companyId,
        },
      });

      if (subjectIds.length > 0) {
        await tx.sectionSubject.createMany({
          data: subjectIds.map((subjectId) => ({
            id: uuidv4(),
            sectionId,
            subjectId,
            companyId,
          })),
        });
      }
    });

    return this.getSectionSubjects(sectionId, companyId);
  }

  async deleteSection(sectionId: string, companyId: string, userId: string) {
    const section = await this.getSection(sectionId, companyId);

    // Check if section has active enrollments
    const enrollmentCount = await this.prisma.studentEnrollment.count(<any>{
      where: {
        sectionId,
        studentProfile: { isActive: true },
      },
    });

    if (enrollmentCount > 0) {
      throw new ConflictException(
        `Cannot delete section "${section.name}": ${enrollmentCount} active student enrollment(s) exist`,
      );
    }

    // Check if section has timetables
    const timetableCount = await this.prisma.timetable.count({
      where: { sectionId },
    });

    if (timetableCount > 0) {
      throw new ConflictException(
        `Cannot delete section "${section.name}": ${timetableCount} timetable(s) exist`,
      );
    }

    // Soft delete
    const result = await this.prisma.section.update(<any>{
      where: { id: sectionId },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletionReason: 'Section deletion by admin',
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_SECTION',
      entity: 'Section',
      entityId: sectionId,
      oldValues: section,
      newValues: result,
    });

    return result;
  }

  // DEPARTMENT CREATION AND UPDATE
  async createDepartment(
    companyId: string,
    branchId: string,
    userId: string,
    createDepartmentDto: CreateDepartmentDto,
  ) {
    // Verify branch exists
    const branch = await this.prisma.branch.findUnique({
      where: { id: branchId },
    });

    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }

    // Check if code already exists for this company
    const existingCode = await this.prisma.department.findFirst({
      where: {
        companyId,
        code: createDepartmentDto.code,
      },
    });

    if (existingCode) {
      throw new ConflictException(
        'Department code already exists for this company',
      );
    }

    const department = await this.prisma.department.create({
      data: {
        id: uuidv4(),
        companyId,
        branchId,
        name: createDepartmentDto.name,
        code: createDepartmentDto.code,
        head: createDepartmentDto.head,
      },
      include: {
        branch: true,
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_DEPARTMENT',
      entity: 'Department',
      entityId: department.id,
      newValues: department,
    });

    return department;
  }

  async updateDepartment(
    departmentId: string,
    companyId: string,
    userId: string,
    updateDepartmentDto: UpdateDepartmentDto,
  ) {
    const department = await this.getDepartment(departmentId, companyId);

    // Check if trying to update code to a code that already exists
    if (
      updateDepartmentDto.code &&
      updateDepartmentDto.code !== department.code
    ) {
      const existingCode = await this.prisma.department.findFirst({
        where: {
          companyId,
          code: updateDepartmentDto.code,
        },
      });

      if (existingCode) {
        throw new ConflictException(
          'Department code already exists for this company',
        );
      }
    }

    const result = await this.prisma.department.update({
      where: { id: departmentId },
      data: updateDepartmentDto,
      include: {
        branch: true,
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'UPDATE_DEPARTMENT',
      entity: 'Department',
      entityId: departmentId,
      oldValues: department,
      newValues: result,
    });

    return result;
  }

  async deleteDepartment(
    departmentId: string,
    companyId: string,
    userId: string,
  ) {
    const department = await this.getDepartment(departmentId, companyId);

    // Check if department has active sections
    const sectionCount = await this.prisma.section.count(<any>{
      where: {
        departmentId,
        isActive: true,
      },
    });

    if (sectionCount > 0) {
      throw new ConflictException(
        `Cannot delete department "${department.name}": ${sectionCount} active section(s) exist`,
      );
    }

    // Soft delete
    const result = await this.prisma.department.update(<any>{
      where: { id: departmentId },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletionReason: 'Department deletion by admin',
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_DEPARTMENT',
      entity: 'Department',
      entityId: departmentId,
      oldValues: department,
      newValues: result,
    });

    return result;
  }

  async createProgram(
    companyId: string,
    userId: string,
    dto: CreateProgramDto,
  ) {
    const [branch, department, existingCode] = await Promise.all([
      this.prisma.branch.findUnique({ where: { id: dto.branchId } }),
      this.prisma.department.findUnique({ where: { id: dto.departmentId } }),
      this.prisma.program.findFirst({ where: { companyId, code: dto.code } }),
    ]);

    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }
    if (!department || department.companyId !== companyId) {
      throw new NotFoundException('Department not found');
    }
    if (department.branchId !== dto.branchId) {
      throw new BadRequestException('Department does not belong to branch');
    }
    if (existingCode) {
      throw new ConflictException(
        'Program code already exists for this company',
      );
    }

    const program = await this.prisma.program.create({
      data: {
        id: uuidv4(),
        companyId,
        branchId: dto.branchId,
        departmentId: dto.departmentId,
        name: dto.name,
        code: dto.code.trim().toUpperCase(),
        durationSemesters: dto.durationSemesters ?? 8,
      },
      include: { branch: true, department: true },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_PROGRAM',
      entity: 'Program',
      entityId: program.id,
      newValues: program,
    });

    return program;
  }

  async getProgramsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.program.findMany({
      where: { companyId, isActive: true },
      include: { branch: true, department: true },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProgramsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.program.count({
      where: { companyId, isActive: true },
    });
  }

  async updateProgram(
    programId: string,
    companyId: string,
    userId: string,
    dto: UpdateProgramDto,
  ) {
    const program = await this.prisma.program.findUnique({
      where: { id: programId },
    });
    if (!program || program.companyId !== companyId) {
      throw new NotFoundException('Program not found');
    }

    if (dto.code && dto.code !== program.code) {
      const existing = await this.prisma.program.findFirst({
        where: { companyId, code: dto.code },
      });
      if (existing) {
        throw new ConflictException(
          'Program code already exists for this company',
        );
      }
    }

    const updated = await this.prisma.program.update({
      where: { id: programId },
      data: {
        name: dto.name,
        code: dto.code?.trim().toUpperCase(),
        durationSemesters: dto.durationSemesters,
        isActive: dto.isActive,
      },
      include: { branch: true, department: true },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'UPDATE_PROGRAM',
      entity: 'Program',
      entityId: programId,
      oldValues: program,
      newValues: updated,
    });

    return updated;
  }
  async getDepartment(departmentId: string, companyId: string) {
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
      include: {
        branch: true,
        sections: { where: { isActive: true } as any },
      },
    });

    if (
      !department ||
      department.companyId !== companyId ||
      !(department as any).isActive
    ) {
      throw new NotFoundException('Department not found');
    }

    return department;
  }

  async getDepartmentsForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.department.findMany(<any>{
      where: { companyId, isActive: true },
      include: {
        branch: true,
        sections: { where: { isActive: true } as any },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDepartmentsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.department.count(<any>{
      where: { companyId, isActive: true },
    });
  }

  // BRANCH METHODS
  async createBranch(
    companyId: string,
    userId: string,
    createBranchDto: CreateBranchDto,
  ) {
    // Check if code already exists for this company
    const existingCode = await this.prisma.branch.findFirst({
      where: {
        companyId,
        code: createBranchDto.code,
      },
    });

    if (existingCode) {
      throw new ConflictException(
        'Branch code already exists for this company',
      );
    }

    const branch = await this.prisma.branch.create({
      data: {
        id: uuidv4(),
        companyId,
        name: createBranchDto.name,
        code: createBranchDto.code,
        address: createBranchDto.address,
        phone: createBranchDto.phone,
        email: createBranchDto.email,
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_BRANCH',
      entity: 'Branch',
      entityId: branch.id,
      newValues: branch,
    });

    return branch;
  }

  async getBranch(branchId: string, companyId: string) {
    const branch = await this.prisma.branch.findUnique({
      where: { id: branchId },
      include: {
        departments: { where: { isActive: true } as any },
        sections: { where: { isActive: true } as any },
      },
    });

    if (!branch || branch.companyId !== companyId) {
      throw new NotFoundException('Branch not found');
    }

    return branch;
  }

  async getBranchesForCompany(companyId: string, skip = 0, take = 10) {
    return this.prisma.branch.findMany({
      where: { companyId },
      include: {
        departments: { where: { isActive: true } as any },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBranchesCountForCompany(companyId: string): Promise<number> {
    return this.prisma.branch.count({
      where: { companyId },
    });
  }

  async updateBranch(
    branchId: string,
    companyId: string,
    userId: string,
    updateBranchDto: UpdateBranchDto,
  ) {
    const branch = await this.getBranch(branchId, companyId);

    // Check if trying to update code to a code that already exists
    if (updateBranchDto.code && updateBranchDto.code !== branch.code) {
      const existingCode = await this.prisma.branch.findFirst({
        where: {
          companyId,
          code: updateBranchDto.code,
        },
      });

      if (existingCode) {
        throw new ConflictException(
          'Branch code already exists for this company',
        );
      }
    }

    const result = await this.prisma.branch.update({
      where: { id: branchId },
      data: updateBranchDto,
      include: {
        departments: { where: { isActive: true } as any },
      },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'UPDATE_BRANCH',
      entity: 'Branch',
      entityId: branchId,
      oldValues: branch,
      newValues: result,
    });

    return result;
  }

  async deleteBranch(branchId: string, companyId: string, userId: string) {
    const branch = await this.getBranch(branchId, companyId);

    // Check if branch has active departments
    const departmentCount = await this.prisma.department.count({
      where: {
        branchId,
        isActive: true,
      },
    });

    if (departmentCount > 0) {
      throw new ConflictException(
        `Cannot delete branch "${branch.name}": ${departmentCount} active department(s) exist`,
      );
    }

    const result = await this.prisma.branch.delete({
      where: { id: branchId },
    });

    // Log to audit trail
    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_BRANCH',
      entity: 'Branch',
      entityId: branchId,
      oldValues: branch,
    });

    return result;
  }

  async createAcademicSession(
    companyId: string,
    dto: CreateAcademicSessionDto,
    userId: string,
  ) {
    const existing = await (this.prisma as any).academicSession.findFirst({
      where: {
        companyId,
        code: dto.code,
      },
    });

    if (existing) {
      throw new ConflictException('Academic session code already exists');
    }

    if (dto.academicYearId) {
      const academicYear = await this.prisma.academicYear.findUnique({
        where: { id: dto.academicYearId },
      });
      if (!academicYear || academicYear.companyId !== companyId) {
        throw new NotFoundException('Academic year not found');
      }
    }

    if (dto.semesterId) {
      const semester = await this.prisma.semester.findUnique({
        where: { id: dto.semesterId },
      });
      if (!semester || semester.companyId !== companyId) {
        throw new NotFoundException('Semester not found');
      }

      if (
        dto.academicYearId &&
        semester.academicYearId !== dto.academicYearId
      ) {
        throw new ConflictException(
          'Semester does not belong to the selected academic year',
        );
      }
    }

    const session = await (this.prisma as any).academicSession.create({
      data: {
        id: uuidv4(),
        companyId,
        academicYearId: dto.academicYearId,
        semesterId: dto.semesterId,
        name: dto.name,
        code: dto.code,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: 'DRAFT',
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_ACADEMIC_SESSION',
      entity: 'AcademicSession',
      entityId: session.id,
      newValues: session,
    });

    return session;
  }

  async listAcademicSessions(companyId: string) {
    return (this.prisma as any).academicSession.findMany({
      where: { companyId },
      include: {
        academicYear: true,
        semester: true,
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async updateAcademicSessionLocks(
    sessionId: string,
    companyId: string,
    dto: UpdateAcademicSessionLockDto,
    userId: string,
  ) {
    const session = await (this.prisma as any).academicSession.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.companyId !== companyId) {
      throw new NotFoundException('Academic session not found');
    }

    if (dto.status === 'ACTIVE') {
      await (this.prisma as any).academicSession.updateMany({
        where: {
          companyId,
          id: { not: sessionId },
          status: 'ACTIVE',
        },
        data: {
          status: 'ARCHIVED',
        },
      });
    }

    const updated = await (this.prisma as any).academicSession.update({
      where: { id: sessionId },
      data: {
        isFinanceLocked: dto.isFinanceLocked,
        isAttendanceLocked: dto.isAttendanceLocked,
        isExamLocked: dto.isExamLocked,
        status: dto.status,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'UPDATE_ACADEMIC_SESSION_LOCKS',
      entity: 'AcademicSession',
      entityId: sessionId,
      oldValues: session,
      newValues: updated,
    });

    return updated;
  }

  async createFacultyMaster(
    companyId: string,
    dto: CreateFacultyMasterDto,
    userId: string,
  ) {
    if (dto.employeeProfileId) {
      const employee = await this.prisma.employeeProfile.findUnique({
        where: { id: dto.employeeProfileId },
      });

      if (!employee || employee.companyId !== companyId || !employee.isActive) {
        throw new NotFoundException('Employee profile not found');
      }

      const existingLink = await (this.prisma as any).facultyMaster.findFirst({
        where: {
          companyId,
          employeeProfileId: dto.employeeProfileId,
        },
      });

      if (existingLink) {
        throw new ConflictException(
          'Faculty profile already exists for this employee',
        );
      }
    }

    if (dto.departmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: dto.departmentId },
      });

      if (!department || department.companyId !== companyId) {
        throw new NotFoundException('Department not found');
      }
    }

    const faculty = await (this.prisma as any).facultyMaster.create({
      data: {
        id: uuidv4(),
        companyId,
        code: dto.code.trim().toUpperCase(),
        name: dto.name,
        employeeProfileId: dto.employeeProfileId,
        departmentId: dto.departmentId,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_FACULTY_MASTER',
      entity: 'FacultyMaster',
      entityId: faculty.id,
      newValues: faculty,
    });

    return faculty;
  }

  async listFacultyMaster(companyId: string) {
    return (this.prisma as any).facultyMaster.findMany({
      where: { companyId },
      include: {
        employeeProfile: {
          include: {
            user: true,
          },
        },
        department: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async createRoomMaster(
    companyId: string,
    dto: CreateRoomMasterDto,
    userId: string,
  ) {
    const room = await (this.prisma as any).roomMaster.create({
      data: {
        id: uuidv4(),
        companyId,
        code: dto.code.trim().toUpperCase(),
        name: dto.name,
        building: dto.building,
        floor: dto.floor,
        capacity: dto.capacity ?? 40,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_ROOM_MASTER',
      entity: 'RoomMaster',
      entityId: room.id,
      newValues: room,
    });

    return room;
  }

  async listRoomMaster(companyId: string) {
    return (this.prisma as any).roomMaster.findMany({
      where: { companyId },
      orderBy: { name: 'asc' },
    });
  }

  async createSubjectFacultyAssignment(
    companyId: string,
    dto: CreateSubjectFacultyAssignmentDto,
    userId: string,
  ) {
    const [section, subject, faculty] = await Promise.all([
      this.prisma.section.findUnique({ where: { id: dto.sectionId } }),
      this.prisma.subject.findUnique({ where: { id: dto.subjectId } }),
      this.prisma.facultyMaster.findUnique({
        where: { id: dto.facultyMasterId },
      }),
    ]);

    if (
      !section ||
      section.companyId !== companyId ||
      !(section as any).isActive
    ) {
      throw new NotFoundException('Section not found');
    }

    if (
      !subject ||
      subject.companyId !== companyId ||
      !(subject as any).isActive
    ) {
      throw new NotFoundException('Subject not found');
    }

    if (!faculty || faculty.companyId !== companyId || !faculty.isActive) {
      throw new NotFoundException('Faculty not found');
    }

    if (dto.semesterId) {
      const semester = await this.prisma.semester.findUnique({
        where: { id: dto.semesterId },
      });

      if (!semester || semester.companyId !== companyId || !semester.isActive) {
        throw new NotFoundException('Semester not found');
      }
    }

    const sectionSubject = await this.prisma.sectionSubject.findFirst({
      where: {
        companyId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
      },
    });

    if (!sectionSubject) {
      throw new BadRequestException(
        'Subject is not assigned to the selected section',
      );
    }

    const existing = await (
      this.prisma as any
    ).subjectFacultyAssignment.findFirst({
      where: {
        companyId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
        semesterId: dto.semesterId ?? null,
        isActive: true,
      },
    });

    if (existing) {
      throw new ConflictException(
        'Faculty assignment already exists for this section and subject',
      );
    }

    const assignment = await (
      this.prisma as any
    ).subjectFacultyAssignment.create({
      data: {
        id: uuidv4(),
        companyId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
        facultyMasterId: dto.facultyMasterId,
        semesterId: dto.semesterId,
      },
      include: {
        section: true,
        subject: true,
        facultyMaster: {
          include: {
            department: true,
            employeeProfile: {
              include: {
                user: true,
              },
            },
          },
        },
        semester: true,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'CREATE_SUBJECT_FACULTY_ASSIGNMENT',
      entity: 'SubjectFacultyAssignment',
      entityId: assignment.id,
      newValues: assignment,
    });

    return assignment;
  }

  async listSubjectFacultyAssignments(
    companyId: string,
    query: ListSubjectFacultyAssignmentsQueryDto,
  ) {
    return (this.prisma as any).subjectFacultyAssignment.findMany({
      where: {
        companyId,
        isActive: true,
        sectionId: query.sectionId,
        subjectId: query.subjectId,
        facultyMasterId: query.facultyMasterId,
        semesterId: query.semesterId,
      },
      include: {
        section: true,
        subject: true,
        facultyMaster: {
          include: {
            department: true,
            employeeProfile: {
              include: {
                user: true,
              },
            },
          },
        },
        semester: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteSubjectFacultyAssignment(
    assignmentId: string,
    companyId: string,
    userId: string,
  ) {
    const assignment = await (
      this.prisma as any
    ).subjectFacultyAssignment.findUnique({
      where: { id: assignmentId },
    });

    if (
      !assignment ||
      assignment.companyId !== companyId ||
      !assignment.isActive
    ) {
      throw new NotFoundException('Subject-faculty assignment not found');
    }

    const removed = await (this.prisma as any).subjectFacultyAssignment.update({
      where: { id: assignmentId },
      data: { isActive: false },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'DELETE_SUBJECT_FACULTY_ASSIGNMENT',
      entity: 'SubjectFacultyAssignment',
      entityId: assignmentId,
      oldValues: assignment,
      newValues: removed,
    });

    return removed;
  }

  async addSubjectPrerequisite(
    companyId: string,
    dto: AddSubjectPrerequisiteDto,
    userId: string,
  ) {
    if (dto.subjectId === dto.prerequisiteSubjectId) {
      throw new BadRequestException('Subject cannot be prerequisite of itself');
    }

    const [subject, prerequisite] = await Promise.all([
      this.prisma.subject.findUnique({ where: { id: dto.subjectId } }),
      this.prisma.subject.findUnique({
        where: { id: dto.prerequisiteSubjectId },
      }),
    ]);

    if (!subject || subject.companyId !== companyId) {
      throw new NotFoundException('Target subject not found');
    }
    if (!prerequisite || prerequisite.companyId !== companyId) {
      throw new NotFoundException('Prerequisite subject not found');
    }

    const relation = await (this.prisma as any).subjectPrerequisite.create({
      data: {
        id: uuidv4(),
        companyId,
        subjectId: dto.subjectId,
        prerequisiteSubjectId: dto.prerequisiteSubjectId,
      },
    });

    await this.audit.log({
      userId,
      companyId,
      action: 'ADD_SUBJECT_PREREQUISITE',
      entity: 'SubjectPrerequisite',
      entityId: relation.id,
      newValues: relation,
    });

    return relation;
  }

  async getSubjectPrerequisites(subjectId: string, companyId: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
    });
    if (!subject || subject.companyId !== companyId) {
      throw new NotFoundException('Subject not found');
    }

    return (this.prisma as any).subjectPrerequisite.findMany({
      where: {
        companyId,
        subjectId,
      },
      include: {
        prerequisiteSubject: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async calculateSgpaCgpa(companyId: string, dto: CalculateGpaDto) {
    const [student, semester] = await Promise.all([
      this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } }),
      this.prisma.semester.findUnique({ where: { id: dto.semesterId } }),
    ]);
    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }
    if (!semester || semester.companyId !== companyId) {
      throw new NotFoundException('Semester not found');
    }

    const results = await this.prisma.result.findMany({
      where: {
        companyId,
        studentId: dto.studentId,
        exam: { semesterId: dto.semesterId },
      },
      include: {
        exam: { include: { subject: true } },
      },
    });

    let totalCredits = 0;
    let weighted = 0;
    for (const r of results) {
      const credit = Number((r.exam as any)?.subject?.credits || 0);
      const gp = Number(r.gradePoint || 0);
      totalCredits += credit;
      weighted += gp * credit;
    }
    const sgpa =
      totalCredits > 0 ? Number((weighted / totalCredits).toFixed(2)) : 0;

    const allSemRecords = await (
      this.prisma as any
    ).studentSemesterGpa.findMany({
      where: { companyId, studentId: dto.studentId },
    });
    const cumulative = [
      ...allSemRecords.filter((s: any) => s.semesterId !== dto.semesterId),
      { sgpa },
    ];
    const cgpa =
      cumulative.length > 0
        ? Number(
            (
              cumulative.reduce(
                (acc: number, item: any) => acc + Number(item.sgpa || 0),
                0,
              ) / cumulative.length
            ).toFixed(2),
          )
        : sgpa;

    return (this.prisma as any).studentSemesterGpa.upsert({
      where: {
        companyId_studentId_semesterId: {
          companyId,
          studentId: dto.studentId,
          semesterId: dto.semesterId,
        },
      },
      update: { sgpa, cgpa, totalCredits, earnedCredits: totalCredits },
      create: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        semesterId: dto.semesterId,
        sgpa,
        cgpa,
        totalCredits,
        earnedCredits: totalCredits,
      },
    });
  }

  async scheduleReExam(companyId: string, dto: ScheduleReExamDto) {
    return (this.prisma as any).studentBacklog.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        subjectId: dto.subjectId,
        semesterId: dto.semesterId ?? null,
        status: 'RE_EXAM_SCHEDULED',
        reExamDate: new Date(dto.reExamDate),
        remarks: dto.remarks ?? null,
      },
    });
  }

  async enforceDetention(companyId: string, dto: EnforceDetentionDto) {
    const hallTicketBlocked = dto.attendancePercent < dto.thresholdPercent;
    return (this.prisma as any).studentDetention.create({
      data: {
        id: uuidv4(),
        companyId,
        studentId: dto.studentId,
        semesterId: dto.semesterId ?? null,
        attendancePercent: dto.attendancePercent,
        thresholdPercent: dto.thresholdPercent,
        hallTicketBlocked,
        reason: hallTicketBlocked ? 'Attendance below threshold' : null,
      },
    });
  }

  async createElectiveSlotGroup(
    companyId: string,
    dto: CreateElectiveSlotGroupDto,
  ) {
    return (this.prisma as any).electiveSlotGroup.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        semesterId: dto.semesterId ?? null,
        sectionId: dto.sectionId ?? null,
        minSelect: dto.minSelect ?? 1,
        maxSelect: dto.maxSelect ?? 1,
      },
    });
  }

  async assignElectiveSubjects(
    companyId: string,
    slotGroupId: string,
    dto: AssignElectiveSubjectsDto,
  ) {
    await (this.prisma as any).electiveSlotSubject.deleteMany({
      where: { companyId, slotGroupId },
    });
    if (dto.subjectIds.length === 0) return [];
    await (this.prisma as any).electiveSlotSubject.createMany({
      data: dto.subjectIds.map((subjectId) => ({
        id: uuidv4(),
        companyId,
        slotGroupId,
        subjectId,
      })),
    });
    return (this.prisma as any).electiveSlotSubject.findMany({
      where: { companyId, slotGroupId },
    });
  }

  async selectElective(
    companyId: string,
    slotGroupId: string,
    dto: SelectElectiveDto,
  ) {
    const slot = await (this.prisma as any).electiveSlotGroup.findFirst({
      where: { id: slotGroupId, companyId },
    });
    if (!slot) throw new NotFoundException('Elective slot group not found');

    const current = await (this.prisma as any).studentElectiveSelection.count({
      where: { companyId, slotGroupId, studentId: dto.studentId },
    });
    if (current >= slot.maxSelect) {
      throw new ConflictException('Maximum elective selections reached');
    }
    return (this.prisma as any).studentElectiveSelection.create({
      data: {
        id: uuidv4(),
        companyId,
        slotGroupId,
        studentId: dto.studentId,
        subjectId: dto.subjectId,
      },
    });
  }

  async createAcademicCalendarEvent(
    companyId: string,
    dto: CreateAcademicCalendarEventDto,
  ) {
    return (this.prisma as any).academicCalendarEvent.create({
      data: {
        id: uuidv4(),
        companyId,
        title: dto.title,
        eventType: dto.eventType,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        description: dto.description ?? null,
      },
    });
  }

  async recordClassCancellation(
    companyId: string,
    dto: CreateClassCancellationDto,
  ) {
    return (this.prisma as any).classCancellation.create({
      data: {
        id: uuidv4(),
        companyId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId ?? null,
        facultyMasterId: dto.facultyMasterId ?? null,
        cancelledDate: new Date(dto.cancelledDate),
        reason: dto.reason,
        makeupSessionDate: dto.makeupSessionDate
          ? new Date(dto.makeupSessionDate)
          : null,
        makeupAttendanceSessionId: dto.makeupAttendanceSessionId ?? null,
        status: dto.makeupSessionDate ? 'MAKEUP_SCHEDULED' : 'CANCELLED',
      },
    });
  }

  async addInternalMark(companyId: string, dto: CreateInternalMarkDto) {
    return (this.prisma as any).studentInternalMark.create({
      data: { id: uuidv4(), companyId, ...dto },
    });
  }

  async addCoPoMapping(companyId: string, dto: CreateCoPoMappingDto) {
    return (this.prisma as any).subjectCoPoMapping.create({
      data: { id: uuidv4(), companyId, ...dto },
    });
  }

  async upsertBatchProgressionRule(
    companyId: string,
    dto: UpsertBatchProgressionRuleDto,
  ) {
    const existing = await (this.prisma as any).batchProgressionRule.findFirst({
      where: {
        companyId,
        branchId: dto.branchId ?? null,
        departmentId: dto.departmentId ?? null,
        studyYear: dto.studyYear ?? null,
      },
    });
    if (existing) {
      return (this.prisma as any).batchProgressionRule.update({
        where: { id: existing.id },
        data: dto,
      });
    }
    return (this.prisma as any).batchProgressionRule.create({
      data: { id: uuidv4(), companyId, ...dto },
    });
  }

  async evaluateProgression(companyId: string, dto: EvaluateProgressionDto) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }
    const rule = await (this.prisma as any).batchProgressionRule.findFirst({
      where: {
        companyId,
        OR: [
          {
            departmentId: student.departmentId || undefined,
            studyYear: student.studyYear,
          },
          { branchId: student.branchId, studyYear: student.studyYear },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
    const backlogCount = await (this.prisma as any).studentBacklog.count({
      where: {
        companyId,
        studentId: dto.studentId,
        status: { in: ['FAILED', 'RE_EXAM_SCHEDULED'] },
      },
    });
    const gpa = await (this.prisma as any).studentSemesterGpa.findFirst({
      where: {
        companyId,
        studentId: dto.studentId,
        semesterId: dto.semesterId || undefined,
      },
      orderBy: { calculatedAt: 'desc' },
    });
    const allowed = !rule
      ? backlogCount === 0
      : backlogCount <= rule.maxBacklogsAllowed &&
        Number(gpa?.sgpa || 0) >= Number(rule.minSgpaRequired || 0);
    return {
      studentId: dto.studentId,
      allowed,
      reason: allowed ? 'Eligible for progression' : 'Rule criteria not met',
      backlogCount,
      sgpa: gpa?.sgpa ?? null,
      rule,
    };
  }

  async shareSubjectAcrossDepartments(companyId: string, dto: ShareSubjectDto) {
    return (this.prisma as any).subjectDepartmentShare.create({
      data: {
        id: uuidv4(),
        companyId,
        ...dto,
        sectionId: dto.sectionId ?? null,
      },
    });
  }

  async addSyllabusCoverage(companyId: string, dto: CreateSyllabusCoverageDto) {
    return (this.prisma as any).syllabusCoverageEntry.create({
      data: {
        id: uuidv4(),
        companyId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
        facultyMasterId: dto.facultyMasterId ?? null,
        topic: dto.topic,
        coveredOn: new Date(dto.coveredOn),
        completionPercent: dto.completionPercent,
        remarks: dto.remarks ?? null,
      },
    });
  }

  async addLecturePlan(companyId: string, dto: CreateLecturePlanDto) {
    return (this.prisma as any).subjectLecturePlan.create({
      data: {
        id: uuidv4(),
        companyId,
        subjectId: dto.subjectId,
        sectionId: dto.sectionId ?? null,
        facultyMasterId: dto.facultyMasterId ?? null,
        unitName: dto.unitName,
        plannedHours: dto.plannedHours ?? null,
        documentUrl: dto.documentUrl ?? null,
      },
    });
  }
}
