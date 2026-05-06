import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { WorkflowsController } from '@/modules/workflows/controllers/workflows.controller';
import { WorkflowEngine } from '@/workflows/workflow.engine';

@Module({
  imports: [CommonModule],
  controllers: [WorkflowsController],
  providers: [WorkflowEngine],
  exports: [WorkflowEngine],
})
export class WorkflowsModule {}
