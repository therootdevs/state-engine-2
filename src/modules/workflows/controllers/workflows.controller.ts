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
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import {
  CreateWorkflowDto,
  TransitionWorkflowDto,
  RejectWorkflowDto,
  UpsertWorkflowDefinitionDto,
} from '@/modules/workflows/dtos/workflows.dto';
import {
  WorkflowEngine,
  WorkflowType,
} from '@/workflows/workflow.engine';

@Controller('workflows')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WorkflowsController {
  constructor(private readonly workflowEngine: WorkflowEngine) {}

  @Get('stats')
  @Roles('ADMIN')
  async getStats() {
    return this.workflowEngine.getStatistics();
  }

  @Get('active')
  async getActiveWorkflows() {
    const data = await this.workflowEngine.getActiveWorkflows();
    return { data };
  }

  @Get('pending')
  async getPendingWorkflows(@Query('role') role?: string) {
    const data = await this.workflowEngine.getPendingApprovals(role);
    return { data };
  }

  @Get('inbox/me')
  async getMyApprovalInbox(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    const data = await this.workflowEngine.getApprovalInbox(companyId, userId);
    return { data };
  }

  @Get()
  async getWorkflowsByType(@Query('type') type?: WorkflowType) {
    if (!type) {
      const data = await this.workflowEngine.getActiveWorkflows();
      return { data };
    }

    const data = await this.workflowEngine.getWorkflowsByType(type);
    return { data };
  }

  @Get('history/entity')
  async getEntityWorkflowHistory(
    @GetCompanyId() companyId: string,
    @Query('entityType') entityType: string,
    @Query('entityId') entityId: string,
  ) {
    const data = await this.workflowEngine.getWorkflowHistoryForEntity(
      companyId,
      entityType,
      entityId,
    );
    return { data };
  }

  @Get('definitions')
  @Roles('ADMIN', 'HOD')
  async listDefinitions(@GetCompanyId() companyId: string) {
    const data = await this.workflowEngine.listWorkflowDefinitions(companyId);
    return { data };
  }

  @Post('definitions')
  @Roles('ADMIN')
  async upsertDefinition(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertWorkflowDefinitionDto,
  ) {
    return this.workflowEngine.upsertWorkflowDefinition(
      companyId,
      dto.type as WorkflowType,
      dto.steps || {},
      dto.slaMinutes,
    );
  }

  @Get('dead-letter')
  @Roles('ADMIN')
  async listDeadLetter(@GetCompanyId() companyId: string) {
    const data = await this.workflowEngine.listDeadLetters(companyId);
    return { data };
  }

  @Post('dead-letter/:id/recover')
  @Roles('ADMIN')
  async recoverDeadLetter(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') id: string,
  ) {
    return this.workflowEngine.recoverDeadLetter(companyId, id, userId);
  }

  @Get(':id/audit')
  async getAuditTrail(@Param('id') id: string) {
    const data = await this.workflowEngine.getAuditTrail(id);
    return { data };
  }

  @Get(':id')
  async getWorkflow(@Param('id') id: string) {
    const workflow = await this.workflowEngine.getWorkflow(id);
    return workflow || null;
  }

  @Post()
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createWorkflow(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateWorkflowDto,
  ) {
    return this.workflowEngine.createWorkflow(
      companyId,
      dto.type,
      dto.entityType,
      dto.entityId,
      dto.data || {},
      userId,
    );
  }

  @Post(':id/transition')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.OK)
  async transitionWorkflow(
    @Param('id') id: string,
    @GetUserId() userId: string,
    @Body() dto: TransitionWorkflowDto,
  ) {
    return this.workflowEngine.transitionWorkflow(
      id,
      dto.newState,
      userId,
      dto.reason,
    );
  }

  @Post(':id/approve')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.OK)
  async approveWorkflow(@Param('id') id: string, @GetUserId() userId: string) {
    return this.workflowEngine.approveWorkflow(id, userId);
  }

  @Post(':id/reject')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.OK)
  async rejectWorkflow(
    @Param('id') id: string,
    @GetUserId() userId: string,
    @Body() dto: RejectWorkflowDto,
  ) {
    return this.workflowEngine.rejectWorkflow(id, userId, dto.reason);
  }
}
