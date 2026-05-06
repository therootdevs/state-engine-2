import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
  NotFoundException,
  ForbiddenException,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { UsersService } from '@/modules/users/services/users.service';
import {
  CreateUserDto,
  UpdateUserDto,
  UpdatePasswordDto,
  AdminResetPasswordDto,
  BulkCreateUsersCsvDto,
} from '@/modules/users/dtos/user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('ADMIN')
  async getAllUsers(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const users = await this.usersService.getUsersForCompany(
      companyId,
      Number(skip),
      Number(take),
      userId,
    );
    const count = await this.usersService.getUsersCountForCompany(companyId);

    return {
      data: users,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @Post()
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUserId() currentUserId: string,
    @Req() req: any,
  ) {
    const roles: string[] = req?.user?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    if (!isAdmin && id !== currentUserId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    return this.usersService.updateUser(id, updateUserDto);
  }

  @Put(':id/password')
  async updatePassword(
    @Param('id') id: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
    @GetUserId() currentUserId: string,
    @Req() req: any,
  ) {
    const roles: string[] = req?.user?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    if (!isAdmin && id !== currentUserId) {
      throw new ForbiddenException('You can only update your own password');
    }

    return this.usersService.updatePassword(
      id,
      updatePasswordDto.currentPassword,
      updatePasswordDto.newPassword,
    );
  }

  @Post('bulk-import/csv')
  @Roles('ADMIN')
  async bulkImportUsersCsv(
    @GetCompanyId() companyId: string,
    @Body() dto: BulkCreateUsersCsvDto,
  ) {
    return this.usersService.bulkCreateUsersFromCsv(
      companyId,
      dto.csvContent,
      dto.defaultPassword,
      dto.roleName || 'STUDENT',
    );
  }

  @Post(':id/admin-reset-password')
  @Roles('ADMIN')
  async adminResetPassword(
    @Param('id') id: string,
    @GetCompanyId() companyId: string,
    @Body() dto: AdminResetPasswordDto,
  ) {
    return this.usersService.adminResetPassword(companyId, id, dto.newPassword);
  }

  @Post(':userId/roles/:roleId')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async assignRole(
    @Param('userId') userId: string,
    @Param('roleId') roleId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.usersService.assignRole(userId, roleId, companyId);
  }

  @Delete(':userId/roles/:roleId')
  @Roles('ADMIN')
  async removeRole(
    @Param('userId') userId: string,
    @Param('roleId') roleId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.usersService.removeRole(userId, roleId, companyId);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  @Post(':id/deactivate')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.OK)
  async deactivateUser(@Param('id') id: string) {
    return this.usersService.deactivateUser(id);
  }

  @Post(':id/activate')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.OK)
  async activateUser(@Param('id') id: string) {
    return this.usersService.activateUser(id);
  }
}
