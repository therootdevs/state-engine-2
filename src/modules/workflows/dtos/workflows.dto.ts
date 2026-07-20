import {
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

const WORKFLOW_TYPES = [
  'ENROLLMENT',
  'PAYMENT',
  'EXAM',
  'ATTENDANCE',
  'ADMISSION',
  'LEAVE_REQUEST',
  'CERTIFICATE_REQUEST',
  'FEE_WAIVER',
  'ATTENDANCE_CORRECTION',
  'DOCUMENT_VERIFICATION',
  'GRADE_CORRECTION',
  'TIMETABLE_CHANGE',
] as const;
const WORKFLOW_STATES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'PROCESSING',
  'COMPLETED',
  'CANCELLED',
] as const;

export class CreateWorkflowDto {
  @IsString()
  @IsIn(WORKFLOW_TYPES)
  type: (typeof WORKFLOW_TYPES)[number];

  @IsString()
  @IsNotEmpty()
  entityType: string;

  @IsString()
  @IsNotEmpty()
  entityId: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

export class TransitionWorkflowDto {
  @IsString()
  @IsIn(WORKFLOW_STATES)
  newState: (typeof WORKFLOW_STATES)[number];

  @IsOptional()
  @IsString()
  reason?: string;
}

export class RejectWorkflowDto {
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class UpsertWorkflowDefinitionDto {
  @IsString()
  @IsIn(WORKFLOW_TYPES)
  type: (typeof WORKFLOW_TYPES)[number];

  @IsObject()
  steps: Record<string, any>;

  @IsOptional()
  slaMinutes?: number;
}
