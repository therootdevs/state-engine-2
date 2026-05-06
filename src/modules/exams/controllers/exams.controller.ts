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
import { ExamsService } from '@/modules/exams/services/exams.service';
import {
  CreateExamDto,
  UpdateExamDto,
  CreateResultDto,
  UpdateResultDto,
  CreateGradingSchemeDto,
  UpdateGradingSchemeDto,
} from '@/modules/exams/dtos/exams.dto';

@Controller('exams')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamsController {
  constructor(private examsService: ExamsService) {}

  @Post('grading-schemes')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createGradingScheme(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateGradingSchemeDto,
  ) {
    return this.examsService.createGradingScheme(companyId, dto);
  }

  @Get('grading-schemes')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listGradingSchemes(@GetCompanyId() companyId: string) {
    return this.examsService.listGradingSchemes(companyId);
  }

  @Put('grading-schemes/:id')
  @Roles('ADMIN', 'HOD')
  async updateGradingScheme(
    @Param('id') schemeId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: UpdateGradingSchemeDto,
  ) {
    return this.examsService.updateGradingScheme(schemeId, companyId, dto);
  }

  // EXAM ENDPOINTS
  @Post()
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async createExam(
    @GetCompanyId() companyId: string,
    @Body() createExamDto: CreateExamDto,
  ) {
    return this.examsService.createExam(companyId, createExamDto);
  }

  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllExams(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const exams = await this.examsService.getExamsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count = await this.examsService.getExamsCountForCompany(companyId);

    return {
      data: exams,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getExam(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getExam(examId, companyId);
  }

  @Get(':id/timetable')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getExamTimetable(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getExamTimetable(examId, companyId);
  }

  @Post(':id/republish-notice')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.OK)
  async republishExamNotice(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.republishExamNotice(examId, companyId);
  }

  @Get('subject/:subjectId')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getExamsBySubject(
    @Param('subjectId') subjectId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getExamsBySubject(subjectId, companyId);
  }

  @Put(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async updateExam(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
    @Body() updateExamDto: UpdateExamDto,
  ) {
    return this.examsService.updateExam(examId, companyId, updateExamDto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async deleteExam(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.deleteExam(examId, companyId);
  }

  @Get(':id/statistics')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getExamStatistics(
    @Param('id') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getExamStatistics(examId, companyId);
  }

  // RESULT ENDPOINTS
  @Post('results')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async createResult(
    @GetCompanyId() companyId: string,
    @Body() createResultDto: CreateResultDto,
  ) {
    return this.examsService.createResult(companyId, createResultDto);
  }

  @Get('results/:resultId')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getResult(
    @Param('resultId') resultId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getResult(resultId, companyId);
  }

  @Get('results/student/:studentId')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getResultsByStudent(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getResultsByStudent(studentId, companyId);
  }

  @Get('results/exam/:examId')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getResultsByExam(
    @Param('examId') examId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.getResultsByExam(examId, companyId);
  }

  @Put('results/:resultId')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async updateResult(
    @Param('resultId') resultId: string,
    @GetCompanyId() companyId: string,
    @Body() updateResultDto: UpdateResultDto,
  ) {
    return this.examsService.updateResult(resultId, companyId, updateResultDto);
  }

  @Delete('results/:resultId')
  @Roles('ADMIN')
  async deleteResult(
    @Param('resultId') resultId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.examsService.deleteResult(resultId, companyId);
  }
}
