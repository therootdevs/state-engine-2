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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ParseFilePipeBuilder,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { AdmissionsService } from '@/modules/admissions/services/admissions.service';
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

@Controller('admissions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdmissionsController {
  constructor(private admissionsService: AdmissionsService) {}

  @Post('applications')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createAdmissionApplication(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateAdmissionApplicationDto,
  ) {
    return this.admissionsService.createAdmissionApplication(
      companyId,
      dto,
      userId,
    );
  }

  @Get('applications')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAdmissionApplications(
    @GetCompanyId() companyId: string,
    @Query('status') status?: string,
    @Query('academicSessionId') academicSessionId?: string,
  ) {
    return this.admissionsService.getAdmissionApplications(
      companyId,
      status,
      academicSessionId,
    );
  }

  @Put('applications/:id/status')
  @Roles('ADMIN', 'HOD')
  async updateAdmissionStatus(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: UpdateAdmissionStatusDto,
  ) {
    return this.admissionsService.updateAdmissionStatus(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }

  @Post('applications/:id/convert-to-student')
  @Roles('ADMIN', 'HOD')
  async convertAdmissionToStudent(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ConvertAdmissionToStudentDto,
  ) {
    return this.admissionsService.convertAdmissionToStudent(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }

  @Post('applications/:id/documents')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async addAdmissionDocument(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateAdmissionDocumentDto,
  ) {
    return this.admissionsService.addAdmissionDocument(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }

  @Post('applications/:id/documents/upload')
  @Roles('ADMIN', 'HOD')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  @HttpCode(HttpStatus.CREATED)
  async uploadAdmissionDocument(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body('documentType') documentType: string,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType:
            /(pdf|jpg|jpeg|png|webp|msword|vnd\.openxmlformats-officedocument)/i,
        })
        .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
        .build({ fileIsRequired: true }),
    )
    file?: any,
  ) {
    if (!documentType?.trim()) {
      throw new BadRequestException('documentType is required');
    }

    return this.admissionsService.uploadAdmissionDocument(
      applicationId,
      companyId,
      documentType.trim(),
      file,
      userId,
    );
  }

  @Put('documents/:id/verify')
  @Roles('ADMIN', 'HOD')
  async verifyAdmissionDocument(
    @Param('id') documentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: VerifyAdmissionDocumentDto,
  ) {
    return this.admissionsService.verifyAdmissionDocument(
      documentId,
      companyId,
      dto,
      userId,
    );
  }

  @Put('students/:studentId/compliance')
  @Roles('ADMIN', 'HOD')
  async upsertStudentCompliance(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertStudentComplianceDto,
  ) {
    return this.admissionsService.upsertStudentCompliance(
      studentId,
      companyId,
      dto,
    );
  }

  @Get('students/:studentId/compliance')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getStudentCompliance(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.admissionsService.getStudentCompliance(studentId, companyId);
  }

  @Put('parents/:id/preferences')
  @Roles('ADMIN', 'HOD', 'PARENT')
  async upsertParentCommunicationPreference(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertParentCommunicationPreferenceDto,
  ) {
    return this.admissionsService.upsertParentCommunicationPreference(
      parentId,
      companyId,
      dto,
    );
  }

  @Get('parents/:id/preferences')
  @Roles('ADMIN', 'HOD', 'PARENT')
  async getParentCommunicationPreference(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.admissionsService.getParentCommunicationPreference(
      parentId,
      companyId,
    );
  }

  // PARENT ENDPOINTS
  @Post('parents')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createParent(
    @GetCompanyId() companyId: string,
    @Body() createParentDto: CreateParentDto,
  ) {
    return this.admissionsService.createParent(companyId, createParentDto);
  }

  @Get('parents')
  @Roles('ADMIN', 'HOD')
  async getAllParents(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const parents = await this.admissionsService.getParentsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.admissionsService.getParentsCountForCompany(companyId);

    return {
      data: parents,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('parents/:id')
  @Roles('ADMIN', 'HOD', 'PARENT')
  async getParent(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.admissionsService.getParent(parentId, companyId);
  }

  @Put('parents/:id')
  @Roles('ADMIN', 'HOD', 'PARENT')
  async updateParent(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
    @Body() updateParentDto: UpdateParentDto,
  ) {
    return this.admissionsService.updateParent(
      parentId,
      companyId,
      updateParentDto,
    );
  }

  @Delete('parents/:id')
  @Roles('ADMIN')
  async deleteParent(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.admissionsService.deleteParent(parentId, companyId);
  }

  @Get('parents/:id/students')
  @Roles('ADMIN', 'HOD', 'PARENT')
  async getParentStudents(
    @Param('id') parentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.admissionsService.getParentStudents(parentId, companyId);
  }

  @Put('form-template')
  @Roles('ADMIN', 'HOD')
  async upsertAdmissionFormTemplate(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertAdmissionFormTemplateDto,
  ) {
    return this.admissionsService.upsertAdmissionFormTemplate(companyId, dto);
  }

  @Put('seat-matrix')
  @Roles('ADMIN', 'HOD')
  async upsertSeatMatrix(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertSeatMatrixDto,
  ) {
    return this.admissionsService.upsertSeatMatrix(companyId, dto);
  }

  @Get('seat-matrix')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getSeatMatrix(
    @GetCompanyId() companyId: string,
    @Query('academicSessionId') academicSessionId?: string,
  ) {
    return this.admissionsService.getSeatMatrix(companyId, academicSessionId);
  }

  @Post('counselling-rounds')
  @Roles('ADMIN', 'HOD')
  async createCounsellingRound(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateCounsellingRoundDto,
  ) {
    return this.admissionsService.createCounsellingRound(companyId, dto);
  }

  @Post('merit/generate')
  @Roles('ADMIN', 'HOD')
  async generateMeritList(
    @GetCompanyId() companyId: string,
    @Body() dto: GenerateMeritListDto,
  ) {
    return this.admissionsService.generateMeritList(companyId, dto);
  }

  @Post('allotment/run')
  @Roles('ADMIN', 'HOD')
  async runSeatAllotment(
    @GetCompanyId() companyId: string,
    @Body() dto: RunSeatAllotmentDto,
  ) {
    return this.admissionsService.runSeatAllotment(companyId, dto);
  }

  @Post('allotment/release-seat')
  @Roles('ADMIN', 'HOD')
  async releaseSeatAndPromoteWaitlist(
    @GetCompanyId() companyId: string,
    @Body() dto: ReleaseSeatDto,
  ) {
    return this.admissionsService.releaseSeatAndPromoteWaitlist(companyId, dto);
  }

  @Post('applications/:id/offer-letter')
  @Roles('ADMIN', 'HOD')
  async generateOfferLetter(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: GenerateOfferLetterDto,
  ) {
    return this.admissionsService.generateOfferLetter(
      applicationId,
      companyId,
      dto,
    );
  }

  @Post('applications/:id/payments')
  @Roles('ADMIN', 'HOD')
  async recordAdmissionPayment(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: RecordAdmissionPaymentDto,
  ) {
    return this.admissionsService.recordAdmissionPayment(
      applicationId,
      companyId,
      dto,
    );
  }

  @Post('applications/:id/withdraw')
  @Roles('ADMIN', 'HOD')
  async withdrawApplication(
    @Param('id') applicationId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: WithdrawApplicationDto,
  ) {
    return this.admissionsService.withdrawApplication(
      applicationId,
      companyId,
      userId,
      dto,
    );
  }

  @Post('applications/import')
  @Roles('ADMIN', 'HOD')
  async bulkImportApplications(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: BulkImportAdmissionApplicationsDto,
  ) {
    return this.admissionsService.bulkImportApplications(
      companyId,
      userId,
      dto,
    );
  }

  @Get('dashboard/funnel')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAdmissionDashboardFunnel(
    @GetCompanyId() companyId: string,
    @Query('academicSessionId') academicSessionId?: string,
  ) {
    return this.admissionsService.getAdmissionDashboardFunnel(
      companyId,
      academicSessionId,
    );
  }
}
