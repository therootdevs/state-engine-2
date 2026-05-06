import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Permission } from '@/common/decorators/permission.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { CampusService } from '@/modules/campus/services/campus.service';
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

@Controller('campus')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
export class CampusController {
  constructor(private campusService: CampusService) {}

  @Post('feedback/forms')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createFeedbackForm(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFeedbackFormDto,
  ) {
    return this.campusService.createFeedbackForm(companyId, dto, userId);
  }

  @Get('feedback/forms')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async listFeedbackForms(@GetCompanyId() companyId: string) {
    return this.campusService.listFeedbackForms(companyId);
  }

  @Post('feedback/forms/:id/questions')
  @Roles('ADMIN', 'HOD')
  async addFeedbackQuestion(
    @GetCompanyId() companyId: string,
    @Param('id') formId: string,
    @Body() dto: AddFeedbackQuestionDto,
  ) {
    return this.campusService.addFeedbackQuestion(companyId, formId, dto);
  }

  @Post('feedback/forms/:id/submit')
  @Roles('STUDENT')
  async submitFeedback(
    @GetCompanyId() companyId: string,
    @Param('id') formId: string,
    @Body() dto: SubmitFeedbackDto,
  ) {
    return this.campusService.submitFeedback(companyId, formId, dto);
  }

  @Get('feedback/forms/:id/responses')
  @Roles('ADMIN', 'HOD')
  async getFeedbackResponses(
    @GetCompanyId() companyId: string,
    @Param('id') formId: string,
  ) {
    return this.campusService.getFeedbackResponses(companyId, formId);
  }

  @Post('lms/materials')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async createLmsMaterial(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateLmsMaterialDto,
  ) {
    return this.campusService.createLmsMaterial(companyId, dto);
  }

  @Get('lms/materials')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async listLmsMaterials(
    @GetCompanyId() companyId: string,
    @Query('subjectCode') subjectCode?: string,
  ) {
    return this.campusService.listLmsMaterials(companyId, subjectCode);
  }

  @Post('inventory/items')
  @Roles('ADMIN', 'HOD')
  async createInventoryItem(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateInventoryItemDto,
  ) {
    return this.campusService.createInventoryItem(companyId, dto);
  }

  @Get('inventory/items')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listInventoryItems(@GetCompanyId() companyId: string) {
    return this.campusService.listInventoryItems(companyId);
  }

  @Post('inventory/items/:id/logs')
  @Roles('ADMIN', 'HOD')
  async addInventoryLog(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') itemId: string,
    @Body() dto: AddInventoryLogDto,
  ) {
    return this.campusService.addInventoryLog(companyId, itemId, dto, userId);
  }

  @Post('mentoring/assignments')
  @Roles('ADMIN', 'HOD')
  async assignMentor(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateMentorAssignmentDto,
  ) {
    return this.campusService.assignMentor(companyId, dto);
  }

  @Get('mentoring/assignments')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listMentorAssignments(@GetCompanyId() companyId: string) {
    return this.campusService.listMentorAssignments(companyId);
  }

  @Post('tnp/jobs')
  @Roles('ADMIN', 'HOD')
  async createTnpJob(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateTnpJobDto,
  ) {
    return this.campusService.createTnpJob(companyId, dto);
  }

  @Get('tnp/jobs')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async listTnpJobs(@GetCompanyId() companyId: string) {
    return this.campusService.listTnpJobs(companyId);
  }

  @Post('tnp/jobs/:id/apply')
  @Roles('STUDENT')
  async applyTnpJob(
    @GetCompanyId() companyId: string,
    @Param('id') jobId: string,
    @Body() dto: ApplyTnpJobDto,
  ) {
    return this.campusService.applyTnpJob(companyId, jobId, dto);
  }

  @Get('tnp/applications')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listTnpApplications(@GetCompanyId() companyId: string) {
    return this.campusService.listTnpApplications(companyId);
  }

  @Post('hostel/blocks')
  @Roles('ADMIN', 'HOD')
  async createHostelBlock(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateHostelBlockDto,
  ) {
    return this.campusService.createHostelBlock(companyId, dto);
  }

  @Get('hostel/blocks')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listHostelBlocks(@GetCompanyId() companyId: string) {
    return this.campusService.listHostelBlocks(companyId);
  }

  @Post('hostel/rooms')
  @Roles('ADMIN', 'HOD')
  async createHostelRoom(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateHostelRoomDto,
  ) {
    return this.campusService.createHostelRoom(companyId, dto);
  }

  @Post('hostel/allocations')
  @Roles('ADMIN', 'HOD')
  async allocateHostel(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateHostelAllocationDto,
  ) {
    return this.campusService.allocateHostel(companyId, dto);
  }

  @Get('hostel/allocations')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listHostelAllocations(@GetCompanyId() companyId: string) {
    return this.campusService.listHostelAllocations(companyId);
  }

  @Post('certificates/requests')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  async createCertificateRequest(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateCertificateRequestDto,
  ) {
    return this.campusService.createCertificateRequest(companyId, dto);
  }

  @Post('certificates/requests/:id/send-otp')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  async sendCertificateOtp(
    @GetCompanyId() companyId: string,
    @Param('id') requestId: string,
  ) {
    return this.campusService.sendCertificateOtp(requestId, companyId);
  }

  @Post('certificates/requests/:id/verify-otp')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  async verifyCertificateOtp(
    @GetCompanyId() companyId: string,
    @Param('id') requestId: string,
    @Body() dto: VerifyCertificateOtpDto,
  ) {
    return this.campusService.verifyCertificateOtp(requestId, companyId, dto);
  }

  @Post('certificates/requests/:id/review')
  @Roles('ADMIN', 'HOD')
  async reviewCertificateRequest(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') requestId: string,
    @Body() dto: ReviewCertificateRequestDto,
  ) {
    return this.campusService.reviewCertificateRequest(
      requestId,
      companyId,
      dto,
      userId,
    );
  }

  @Get('certificates/requests')
  @Roles('ADMIN', 'HOD', 'STUDENT')
  async listCertificateRequests(
    @GetCompanyId() companyId: string,
    @Query('status') status?: string,
  ) {
    return this.campusService.listCertificateRequests(companyId, status);
  }

  @Post('id-cards/templates')
  @Roles('ADMIN', 'HOD')
  async createIdCardTemplate(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateIdCardTemplateDto,
  ) {
    return this.campusService.createIdCardTemplate(companyId, dto);
  }

  @Post('id-cards/generate/:studentId')
  @Roles('ADMIN', 'HOD')
  async generateIdCard(
    @GetCompanyId() companyId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.campusService.generateIdCard(companyId, studentId);
  }

  @Get('id-cards/:studentId')
  @Roles('ADMIN', 'HOD', 'STUDENT')
  async getLatestIdCard(
    @GetCompanyId() companyId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.campusService.getLatestIdCard(companyId, studentId);
  }

  @Post('leave/requests')
  @Roles('STUDENT', 'FACULTY')
  @Permission('campus.leave', 'create')
  async createLeaveRequest(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateLeaveRequestDto,
  ) {
    return this.campusService.createLeaveRequest(companyId, userId, dto);
  }

  @Get('leave/requests')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  @Permission('campus.leave', 'view')
  async listLeaveRequests(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('status') status?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    return this.campusService.listLeaveRequests(companyId, userId, status);
  }

  @Post('leave/requests/:id/review')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @Permission('campus.leave', 'update')
  async reviewLeaveRequest(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') requestId: string,
    @Body() dto: ReviewLeaveRequestDto,
  ) {
    return this.campusService.reviewLeaveRequest(
      companyId,
      requestId,
      userId,
      dto,
    );
  }
}
