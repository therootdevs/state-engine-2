import {
  IsString,
  IsUUID,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  IsDateString,
  IsIn,
  IsObject,
} from 'class-validator';
import { NotificationType } from '@prisma/client';

export class CreateNotificationDto {
  @IsUUID()
  userId: string;

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  metadata?: string; // JSON string
}

export class BulkCreateNotificationsDto {
  @IsArray()
  @IsUUID('4', { each: true })
  userIds: string[];

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  metadata?: string;
}

export class UpdateNotificationDto {
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}

export class NotificationResponseDto {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export class CreateMessageTemplateDto {
  @IsString()
  key: string;

  @IsString()
  channel: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsString()
  body: string;
}

export class BroadcastNotificationDto {
  @IsString()
  audienceType: 'ROLE' | 'DEPARTMENT' | 'SECTION' | 'USER_IDS';

  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsString()
  departmentId?: string;

  @IsOptional()
  @IsString()
  sectionId?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  userIds?: string[];

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;
}

export class ScheduleDispatchDto {
  @IsIn(['EMAIL', 'SMS', 'PUSH', 'WHATSAPP'])
  channel: string;

  @IsUUID()
  targetUserId: string;

  @IsOptional()
  @IsString()
  templateKey?: string;

  @IsOptional()
  @IsObject()
  payload?: Record<string, any>;

  @IsDateString()
  scheduledAt: string;
}

export class CreateAnnouncementDto {
  @IsString()
  title: string;
  @IsString()
  body: string;
  @IsOptional()
  @IsString()
  category?: string;
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
  @IsOptional()
  @IsString()
  targetRole?: string;
  @IsOptional()
  @IsString()
  targetDepartmentId?: string;
  @IsOptional()
  @IsString()
  targetSectionId?: string;
}

export class CreateDirectMessageDto {
  @IsUUID()
  recipientUserId: string;
  @IsString()
  message: string;
  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}

export class CreateCommunicationCampaignDto {
  @IsString()
  name: string;
  @IsIn(['EMAIL', 'SMS', 'PUSH', 'WHATSAPP'])
  channel: string;
  @IsOptional()
  @IsString()
  templateKey?: string;
  @IsOptional()
  @IsObject()
  payload?: Record<string, any>;
  @IsIn(['ROLE', 'DEPARTMENT', 'SECTION', 'USER_IDS'])
  audienceType: 'ROLE' | 'DEPARTMENT' | 'SECTION' | 'USER_IDS';
  @IsOptional()
  @IsString()
  role?: string;
  @IsOptional()
  @IsString()
  departmentId?: string;
  @IsOptional()
  @IsString()
  sectionId?: string;
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  userIds?: string[];
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
