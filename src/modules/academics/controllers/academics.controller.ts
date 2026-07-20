import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { AcademicsService } from '@/modules/academics/services/academics.service';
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

@Controller('academics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AcademicsController {
  constructor(private academicsService: AcademicsService) {}

  @Post('academic-years')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createAcademicYear(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateAcademicYearDto,
  ) {
    return this.academicsService.createAcademicYear(companyId, dto);
  }

  @Get('academic-years')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listAcademicYears(@GetCompanyId() companyId: string) {
    return this.academicsService.listAcademicYears(companyId);
  }

  @Put('academic-years/:id')
  @Roles('ADMIN', 'HOD')
  async updateAcademicYear(
    @Param('id') academicYearId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: UpdateAcademicYearDto,
  ) {
    return this.academicsService.updateAcademicYear(
      academicYearId,
      companyId,
      dto,
    );
  }

  @Post('semesters')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createSemester(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateSemesterDto,
  ) {
    return this.academicsService.createSemester(companyId, dto);
  }

  @Get('semesters')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listSemesters(
    @GetCompanyId() companyId: string,
    @Query('academicYearId') academicYearId?: string,
  ) {
    return this.academicsService.listSemesters(companyId, academicYearId);
  }

  @Put('semesters/:id')
  @Roles('ADMIN', 'HOD')
  async updateSemester(
    @Param('id') semesterId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: UpdateSemesterDto,
  ) {
    return this.academicsService.updateSemester(semesterId, companyId, dto);
  }

  @Post('sessions')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createAcademicSession(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateAcademicSessionDto,
  ) {
    return this.academicsService.createAcademicSession(companyId, dto, userId);
  }

  @Get('sessions')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listAcademicSessions(@GetCompanyId() companyId: string) {
    return this.academicsService.listAcademicSessions(companyId);
  }

  @Put('sessions/:id/locks')
  @Roles('ADMIN')
  async updateSessionLocks(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: UpdateAcademicSessionLockDto,
  ) {
    return this.academicsService.updateAcademicSessionLocks(
      sessionId,
      companyId,
      dto,
      userId,
    );
  }

  @Post('resources/faculty')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createFacultyMaster(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFacultyMasterDto,
  ) {
    return this.academicsService.createFacultyMaster(companyId, dto, userId);
  }

  @Get('resources/faculty')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listFacultyMaster(@GetCompanyId() companyId: string) {
    return this.academicsService.listFacultyMaster(companyId);
  }

  @Post('resources/rooms')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createRoomMaster(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateRoomMasterDto,
  ) {
    return this.academicsService.createRoomMaster(companyId, dto, userId);
  }

  @Get('resources/rooms')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listRoomMaster(@GetCompanyId() companyId: string) {
    return this.academicsService.listRoomMaster(companyId);
  }

  @Post('resources/subject-faculty-assignments')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createSubjectFacultyAssignment(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateSubjectFacultyAssignmentDto,
  ) {
    return this.academicsService.createSubjectFacultyAssignment(
      companyId,
      dto,
      userId,
    );
  }

  @Get('resources/subject-faculty-assignments')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listSubjectFacultyAssignments(
    @GetCompanyId() companyId: string,
    @Query() query: ListSubjectFacultyAssignmentsQueryDto,
  ) {
    return this.academicsService.listSubjectFacultyAssignments(
      companyId,
      query,
    );
  }

  @Delete('resources/subject-faculty-assignments/:id')
  @Roles('ADMIN', 'HOD')
  async deleteSubjectFacultyAssignment(
    @Param('id') assignmentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.academicsService.deleteSubjectFacultyAssignment(
      assignmentId,
      companyId,
      userId,
    );
  }

  @Post('subjects/prerequisites')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async addSubjectPrerequisite(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: AddSubjectPrerequisiteDto,
  ) {
    return this.academicsService.addSubjectPrerequisite(companyId, dto, userId);
  }

  @Get('subjects/:id/prerequisites')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getSubjectPrerequisites(
    @Param('id') subjectId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getSubjectPrerequisites(subjectId, companyId);
  }

  // SUBJECT ENDPOINTS
  @Post('subjects')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createSubject(
    @GetCompanyId() companyId: string,
    @Body() createSubjectDto: CreateSubjectDto,
  ) {
    return this.academicsService.createSubject(companyId, createSubjectDto);
  }

  @Get('subjects')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllSubjects(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const subjects = await this.academicsService.getSubjectsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getSubjectsCountForCompany(companyId);

    return {
      data: subjects,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('subjects/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getSubject(
    @Param('id') subjectId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getSubject(subjectId, companyId);
  }

  @Put('subjects/:id')
  @Roles('ADMIN', 'HOD')
  async updateSubject(
    @Param('id') subjectId: string,
    @GetCompanyId() companyId: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
  ) {
    return this.academicsService.updateSubject(
      subjectId,
      companyId,
      updateSubjectDto,
    );
  }

  @Delete('subjects/:id')
  @Roles('ADMIN')
  async deleteSubject(
    @Param('id') subjectId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.academicsService.deleteSubject(subjectId, companyId, userId);
  }

  // CURRICULUM ENDPOINTS
  @Post('curriculums')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createCurriculum(
    @GetCompanyId() companyId: string,
    @Body() createCurriculumDto: CreateCurriculumDto,
  ) {
    return this.academicsService.createCurriculum(
      companyId,
      createCurriculumDto,
    );
  }

  @Get('curriculums')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAllCurriculums(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const curriculums = await this.academicsService.getCurriculumsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getCurriculumsCountForCompany(companyId);

    return {
      data: curriculums,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('curriculums/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getCurriculum(
    @Param('id') curriculumId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getCurriculum(curriculumId, companyId);
  }

  @Put('curriculums/:id')
  @Roles('ADMIN', 'HOD')
  async updateCurriculum(
    @Param('id') curriculumId: string,
    @GetCompanyId() companyId: string,
    @Body() updateCurriculumDto: UpdateCurriculumDto,
  ) {
    return this.academicsService.updateCurriculum(
      curriculumId,
      companyId,
      updateCurriculumDto,
    );
  }

  @Post('curriculums/:id/items')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async addCurriculumItem(
    @Param('id') curriculumId: string,
    @GetCompanyId() companyId: string,
    @Body() addCurriculumItemDto: AddCurriculumItemDto,
  ) {
    return this.academicsService.addCurriculumItem(
      curriculumId,
      companyId,
      addCurriculumItemDto,
    );
  }

  @Delete('curriculums/:id')
  @Roles('ADMIN')
  async deleteCurriculum(
    @Param('id') curriculumId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.deleteCurriculum(curriculumId, companyId);
  }

  // SECTION ENDPOINTS
  @Post('sections')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createSection(
    @GetCompanyId() companyId: string,
    @Body() createSectionDto: CreateSectionDto,
  ) {
    return this.academicsService.createSection(companyId, createSectionDto);
  }

  @Get('sections')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllSections(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const sections = await this.academicsService.getSectionsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getSectionsCountForCompany(companyId);

    return {
      data: sections,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('sections/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getSection(
    @Param('id') sectionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getSection(sectionId, companyId);
  }

  @Put('sections/:id')
  @Roles('ADMIN', 'HOD')
  async updateSection(
    @Param('id') sectionId: string,
    @GetCompanyId() companyId: string,
    @Body() updateSectionDto: UpdateSectionDto,
  ) {
    return this.academicsService.updateSection(
      sectionId,
      companyId,
      updateSectionDto,
    );
  }

  @Get('sections/:id/subjects')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getSectionSubjects(
    @Param('id') sectionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getSectionSubjects(sectionId, companyId);
  }

  @Post('sections/:id/subjects')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.OK)
  async assignSectionSubjects(
    @Param('id') sectionId: string,
    @GetCompanyId() companyId: string,
    @Body() assignSectionSubjectsDto: AssignSectionSubjectsDto,
  ) {
    return this.academicsService.assignSubjectsToSection(
      sectionId,
      companyId,
      assignSectionSubjectsDto,
    );
  }

  @Delete('sections/:id')
  @Roles('ADMIN')
  async deleteSection(
    @Param('id') sectionId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.academicsService.deleteSection(sectionId, companyId, userId);
  }

  // DEPARTMENT ENDPOINTS
  @Post('departments')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createDepartment(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() createDepartmentDto: CreateDepartmentDto,
  ) {
    return this.academicsService.createDepartment(
      companyId,
      createDepartmentDto.branchId,
      userId,
      createDepartmentDto,
    );
  }

  @Get('departments')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllDepartments(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const departments = await this.academicsService.getDepartmentsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getDepartmentsCountForCompany(companyId);

    return {
      data: departments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('departments/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getDepartment(
    @Param('id') departmentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getDepartment(departmentId, companyId);
  }

  @Put('departments/:id')
  @Roles('ADMIN', 'HOD')
  async updateDepartment(
    @Param('id') departmentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
  ) {
    return this.academicsService.updateDepartment(
      departmentId,
      companyId,
      userId,
      updateDepartmentDto,
    );
  }

  @Delete('departments/:id')
  @Roles('ADMIN')
  async deleteDepartment(
    @Param('id') departmentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.academicsService.deleteDepartment(
      departmentId,
      companyId,
      userId,
    );
  }

  @Post('programs')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createProgram(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateProgramDto,
  ) {
    return this.academicsService.createProgram(companyId, userId, dto);
  }

  @Get('programs')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getPrograms(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const data = await this.academicsService.getProgramsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const total =
      await this.academicsService.getProgramsCountForCompany(companyId);
    return {
      data,
      pagination: { total, skip: Number(skip), take: Number(take) },
    };
  }

  @Put('programs/:id')
  @Roles('ADMIN', 'HOD')
  async updateProgram(
    @Param('id') programId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: UpdateProgramDto,
  ) {
    return this.academicsService.updateProgram(
      programId,
      companyId,
      userId,
      dto,
    );
  }

  // BRANCH ENDPOINTS
  @Post('branches')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async createBranch(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() createBranchDto: CreateBranchDto,
  ) {
    return this.academicsService.createBranch(
      companyId,
      userId,
      createBranchDto,
    );
  }

  @Get('branches')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllBranches(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const branches = await this.academicsService.getBranchesForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getBranchesCountForCompany(companyId);

    return {
      data: branches,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('branches/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getBranch(
    @Param('id') branchId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.academicsService.getBranch(branchId, companyId);
  }

  @Put('branches/:id')
  @Roles('ADMIN')
  async updateBranch(
    @Param('id') branchId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() updateBranchDto: UpdateBranchDto,
  ) {
    return this.academicsService.updateBranch(
      branchId,
      companyId,
      userId,
      updateBranchDto,
    );
  }

  @Delete('branches/:id')
  @Roles('ADMIN')
  async deleteBranch(
    @Param('id') branchId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.academicsService.deleteBranch(branchId, companyId, userId);
  }

  @Post('gpa/calculate')
  @Roles('ADMIN', 'HOD')
  async calculateGpa(
    @GetCompanyId() companyId: string,
    @Body() dto: CalculateGpaDto,
  ) {
    return this.academicsService.calculateSgpaCgpa(companyId, dto);
  }

  @Post('backlogs/re-exam')
  @Roles('ADMIN', 'HOD')
  async scheduleReExam(
    @GetCompanyId() companyId: string,
    @Body() dto: ScheduleReExamDto,
  ) {
    return this.academicsService.scheduleReExam(companyId, dto);
  }

  @Post('detention/enforce')
  @Roles('ADMIN', 'HOD')
  async enforceDetention(
    @GetCompanyId() companyId: string,
    @Body() dto: EnforceDetentionDto,
  ) {
    return this.academicsService.enforceDetention(companyId, dto);
  }

  @Post('electives/slot-groups')
  @Roles('ADMIN', 'HOD')
  async createElectiveSlotGroup(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateElectiveSlotGroupDto,
  ) {
    return this.academicsService.createElectiveSlotGroup(companyId, dto);
  }

  @Post('electives/slot-groups/:id/subjects')
  @Roles('ADMIN', 'HOD')
  async assignElectiveSubjects(
    @Param('id') slotGroupId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: AssignElectiveSubjectsDto,
  ) {
    return this.academicsService.assignElectiveSubjects(
      companyId,
      slotGroupId,
      dto,
    );
  }

  @Post('electives/slot-groups/:id/select')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  async selectElective(
    @Param('id') slotGroupId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: SelectElectiveDto,
  ) {
    return this.academicsService.selectElective(companyId, slotGroupId, dto);
  }

  @Post('calendar/events')
  @Roles('ADMIN', 'HOD')
  async createCalendarEvent(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateAcademicCalendarEventDto,
  ) {
    return this.academicsService.createAcademicCalendarEvent(companyId, dto);
  }

  @Post('classes/cancellations')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async recordClassCancellation(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateClassCancellationDto,
  ) {
    return this.academicsService.recordClassCancellation(companyId, dto);
  }

  @Post('marks/internal')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addInternalMark(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateInternalMarkDto,
  ) {
    return this.academicsService.addInternalMark(companyId, dto);
  }

  @Post('outcomes/co-po')
  @Roles('ADMIN', 'HOD')
  async addCoPoMapping(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateCoPoMappingDto,
  ) {
    return this.academicsService.addCoPoMapping(companyId, dto);
  }

  @Put('progression/rules')
  @Roles('ADMIN', 'HOD')
  async upsertProgressionRule(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertBatchProgressionRuleDto,
  ) {
    return this.academicsService.upsertBatchProgressionRule(companyId, dto);
  }

  @Post('progression/evaluate')
  @Roles('ADMIN', 'HOD')
  async evaluateProgression(
    @GetCompanyId() companyId: string,
    @Body() dto: EvaluateProgressionDto,
  ) {
    return this.academicsService.evaluateProgression(companyId, dto);
  }

  @Post('subjects/share')
  @Roles('ADMIN', 'HOD')
  async shareSubject(
    @GetCompanyId() companyId: string,
    @Body() dto: ShareSubjectDto,
  ) {
    return this.academicsService.shareSubjectAcrossDepartments(companyId, dto);
  }

  @Post('syllabus/coverage')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addSyllabusCoverage(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateSyllabusCoverageDto,
  ) {
    return this.academicsService.addSyllabusCoverage(companyId, dto);
  }

  @Post('lecture-plans')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addLecturePlan(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateLecturePlanDto,
  ) {
    return this.academicsService.addLecturePlan(companyId, dto);
  }
}
