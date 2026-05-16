import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTenantModuleDto {
  @IsBoolean()
  isEnabled: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}

export class MapTenantDomainDto {
  @IsString()
  @MaxLength(255)
  domain: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
