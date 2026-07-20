import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { AdminService } from '@/modules/admin/services/admin.service';
import {
  AddIpAllowlistDto,
  CreateApprovalDelegationDto,
  RequestAdminOtpDto,
  RunTenantOnboardingDto,
  SetTwoFactorStatusDto,
  UpsertInstituteSettingsDto,
  UpsertNotificationTriggersDto,
  UpsertSystemConfigDto,
  VerifyAdminOtpDto,
} from '@/modules/admin/dtos/admin.dto';

@Controller('admin-control')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('institute-settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getInstituteSettings(@GetCompanyId() companyId: string) {
    return this.adminService.getInstituteSettings(companyId);
  }

  @Put('institute-settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  upsertInstituteSettings(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertInstituteSettingsDto,
  ) {
    return this.adminService.upsertInstituteSettings(companyId, dto);
  }

  @Get('system-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getSystemConfig(@GetCompanyId() companyId: string) {
    return this.adminService.getSystemConfig(companyId);
  }

  @Put('system-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  upsertSystemConfig(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertSystemConfigDto,
  ) {
    return this.adminService.upsertSystemConfig(companyId, dto);
  }

  @Get('notification-triggers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  listNotificationTriggers(@GetCompanyId() companyId: string) {
    return this.adminService.listNotificationTriggers(companyId);
  }

  @Put('notification-triggers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  upsertNotificationTriggers(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertNotificationTriggersDto,
  ) {
    return this.adminService.upsertNotificationTriggers(
      companyId,
      dto.triggers,
    );
  }

  @Post('2fa/request-otp')
  requestAdminOtp(@Body() dto: RequestAdminOtpDto) {
    return this.adminService.requestAdminOtp(dto.identifier);
  }

  @Post('2fa/verify-otp')
  async verifyAdminOtp(
    @Body() dto: VerifyAdminOtpDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.adminService.verifyAdminOtp(
      dto.challengeId,
      dto.otpCode,
      dto.ipAddress,
      dto.userAgent,
    );
    response.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });
    return { sessionId: result.sessionId };
  }

  @Put('2fa/enabled')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  setTwoFactorEnabled(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: SetTwoFactorStatusDto,
  ) {
    return this.adminService.setTwoFactorEnabled(
      companyId,
      userId,
      dto.enabled,
    );
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  listActiveSessions(@GetCompanyId() companyId: string) {
    return this.adminService.listActiveSessions(companyId);
  }

  @Post('sessions/:id/force-logout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  forceLogout(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.adminService.forceLogoutSession(companyId, sessionId, userId);
  }

  @Get('approval-delegations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  getDelegations(
    @GetCompanyId() companyId: string,
    @Query('userId') userId?: string,
  ) {
    return this.adminService.getActiveDelegations(companyId, userId);
  }

  @Post('approval-delegations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  createDelegation(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateApprovalDelegationDto,
  ) {
    return this.adminService.createApprovalDelegation(companyId, dto);
  }

  @Get('ip-allowlist')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  listIpAllowlist(@GetCompanyId() companyId: string) {
    return this.adminService.listIpAllowlist(companyId);
  }

  @Post('ip-allowlist')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  addIpAllowlist(
    @GetCompanyId() companyId: string,
    @Body() dto: AddIpAllowlistDto,
  ) {
    return this.adminService.addIpAllowlist(companyId, dto.cidrOrIp, dto.notes);
  }

  @Delete('ip-allowlist/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  removeIpAllowlist(
    @GetCompanyId() companyId: string,
    @Param('id') id: string,
  ) {
    return this.adminService.removeIpAllowlist(companyId, id);
  }

  @Post('tenant-onboarding-wizard')
  runTenantOnboarding(@Body() dto: RunTenantOnboardingDto) {
    return this.adminService.runTenantOnboarding(dto);
  }

  @Get('analytics/live-kpis')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  getLiveKpis(@GetCompanyId() companyId: string) {
    return this.adminService.getLiveDashboardKpis(companyId);
  }

  @Get('analytics/exam-results')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  examResultAnalytics(@GetCompanyId() companyId: string) {
    return this.adminService.getExamResultAnalytics(companyId);
  }

  @Get('analytics/departments/comparative-performance')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  deptComparative(@GetCompanyId() companyId: string) {
    return this.adminService.getDepartmentComparativePerformance(companyId);
  }

  @Get('reports/attrition')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  attrition(@GetCompanyId() companyId: string) {
    return this.adminService.getAttritionReport(companyId);
  }

  @Get('reports/tnp-placement')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  tnpPlacement(@GetCompanyId() companyId: string) {
    return this.adminService.getTnpPlacementReport(companyId);
  }

  @Get('reports/faculty-workload-utilization')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  facultyWorkload(@GetCompanyId() companyId: string) {
    return this.adminService.getFacultyWorkloadUtilization(companyId);
  }

  @Get('reports/inventory-consumption')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  inventoryConsumption(@GetCompanyId() companyId: string) {
    return this.adminService.getInventoryConsumptionReport(companyId);
  }

  @Get('reports/custom-builder')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  customBuilder(
    @GetCompanyId() companyId: string,
    @Query('entity') entity = 'students',
    @Query('format') format: 'xlsx' | 'json' = 'xlsx',
  ) {
    return this.adminService.buildCustomReport(companyId, entity, format);
  }

  @Get('reports/naac-aishe-template')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'HOD')
  naacAishe(@GetCompanyId() companyId: string) {
    return this.adminService.exportNaacAisheTemplates(companyId);
  }
}
