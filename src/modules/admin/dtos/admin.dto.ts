import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class UpsertInstituteSettingsDto {
  @IsOptional() @IsString() instituteName?: string;
  @IsOptional() @IsString() accreditationBody?: string;
  @IsOptional() @IsString() naacGrade?: string;
  @IsOptional() @IsString() affiliationDetails?: string;
  @IsOptional() @IsString() academicCalendarType?: string;
}

export class UpsertSystemConfigDto {
  @IsOptional() @IsString() smtpHost?: string;
  @IsOptional() @IsInt() @Min(1) @Max(65535) smtpPort?: number;
  @IsOptional() @IsString() smtpUser?: string;
  @IsOptional() @IsString() smtpPassword?: string;
  @IsOptional() @IsString() smsGatewayApiKey?: string;
  @IsOptional() @IsString() storagePath?: string;
  @IsOptional() @IsString() timezone?: string;
}

export class NotificationTriggerItemDto {
  @IsString() eventKey: string;
  @IsBoolean() isEnabled: boolean;
}

export class UpsertNotificationTriggersDto {
  @IsArray() triggers: NotificationTriggerItemDto[];
}

export class RequestAdminOtpDto {
  @IsString() identifier: string;
}

export class VerifyAdminOtpDto {
  @IsUUID() challengeId: string;
  @IsString() otpCode: string;
  @IsOptional() @IsString() ipAddress?: string;
  @IsOptional() @IsString() userAgent?: string;
}

export class SetTwoFactorStatusDto {
  @IsBoolean() enabled: boolean;
}

export class CreateApprovalDelegationDto {
  @IsUUID() delegatorUserId: string;
  @IsUUID() delegateUserId: string;
  @IsDateString() startDate: string;
  @IsDateString() endDate: string;
  @IsOptional() @IsString() reason?: string;
}

export class AddIpAllowlistDto {
  @IsString() cidrOrIp: string;
  @IsOptional() @IsString() notes?: string;
}

export class RunTenantOnboardingDto {
  @IsString() companyName: string;
  @IsString() companyCode: string;
  @IsString() branchName: string;
  @IsString() departmentName: string;
  @IsString() departmentCode: string;
  @IsString() academicYearName: string;
  @IsInt() semesterNumber: number;
  @IsString() semesterName: string;
  @IsOptional() @IsString() feePolicyName?: string;
}

