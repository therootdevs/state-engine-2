import {
  IsEmail,
  IsString,
  IsOptional,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsUUID()
  companyId: string;

  @IsOptional()
  @IsUUID()
  roleId?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}

export class UpdatePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  newPassword: string;
}

export class UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  companyId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AdminResetPasswordDto {
  @IsString()
  @MinLength(6)
  newPassword: string;
}

export class BulkCreateUsersCsvDto {
  @IsString()
  csvContent: string;

  @IsString()
  @MinLength(6)
  defaultPassword: string;

  @IsOptional()
  @IsString()
  roleName?: string;
}
