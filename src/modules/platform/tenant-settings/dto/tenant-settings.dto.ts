import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTenantSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  instituteName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  smtpHost?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  storagePath?: string;
}
