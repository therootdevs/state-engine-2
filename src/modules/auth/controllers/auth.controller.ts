import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
  Res,
  Req,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from '@/modules/auth/services/auth.service';
import { UsersService } from '@/modules/users/services/users.service';
import {
  LoginDto,
  RegisterDto,
  CreateUserDto,
  AuthResponseDto,
} from '@/modules/auth/dtos/auth.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  private stripAccessToken(
    authResult: AuthResponseDto,
  ): Omit<AuthResponseDto, 'accessToken' | 'refreshToken'> {
    return Object.fromEntries(
      Object.entries(authResult).filter(
        ([key]) => key !== 'accessToken' && key !== 'refreshToken',
      ),
    ) as Omit<AuthResponseDto, 'accessToken' | 'refreshToken'>;
  }

  private setAuthCookies(response: Response, authResult: AuthResponseDto) {
    if (authResult.accessToken) {
      response.cookie('accessToken', authResult.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000,
        path: '/',
      });
    }
    if (authResult.refreshToken) {
      response.cookie('refreshToken', authResult.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/api/v1/auth',
      });
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Omit<AuthResponseDto, 'accessToken' | 'refreshToken'>> {
    const authResult = await this.authService.login(loginDto, {
      ipAddress: request.ip,
    });
    this.setAuthCookies(response, authResult);

    return this.stripAccessToken(authResult);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Omit<AuthResponseDto, 'accessToken' | 'refreshToken'>> {
    const authResult = await this.authService.register(registerDto);
    this.setAuthCookies(response, authResult);
    return this.stripAccessToken(authResult);
  }

  @Post('users')
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Omit<AuthResponseDto, 'accessToken' | 'refreshToken'>> {
    const authResult = await this.authService.createUser(createUserDto);
    this.setAuthCookies(response, authResult);
    return this.stripAccessToken(authResult);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Res({ passthrough: true }) response: Response) {
    const refreshToken = (response.req as any)?.cookies?.refreshToken as
      | string
      | undefined;
    const authResult = await this.authService.refreshAccessToken(
      refreshToken || '',
    );
    this.setAuthCookies(response, authResult);
    return this.stripAccessToken(authResult);
  }

  @Post('permissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async upsertRolePermission(
    @GetCompanyId() companyId: string,
    @Body()
    body: {
      roleName: string;
      feature: string;
      canView?: boolean;
      canCreate?: boolean;
      canUpdate?: boolean;
      canDelete?: boolean;
      dataScope?: string;
    },
  ) {
    return this.authService.upsertRolePermission(companyId, body.roleName, {
      feature: body.feature,
      canView: body.canView,
      canCreate: body.canCreate,
      canUpdate: body.canUpdate,
      canDelete: body.canDelete,
      dataScope: body.dataScope,
    });
  }

  @Get('permissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async listRolePermissions(
    @GetCompanyId() companyId: string,
    @Query('role') role?: string,
  ) {
    return this.authService.getRolePermissions(companyId, role);
  }

  @Post('permissions/bootstrap')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async bootstrapPermissions(@GetCompanyId() companyId: string) {
    return this.authService.bootstrapDefaultPermissions(companyId);
  }

  @Get('capabilities')
  @UseGuards(JwtAuthGuard)
  async getCurrentUserCapabilities(
    @GetUserId() userId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.authService.getUserCapabilities(userId, companyId);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) response: Response) {
    const token = (response.req as any)?.cookies?.accessToken as
      | string
      | undefined;
    if (token) {
      try {
        const payload = this.authService.validateToken(token);
        await this.authService.revokeSession(payload?.sessionId);
      } catch {}
    }
    const refreshToken = (response.req as any)?.cookies?.refreshToken as
      | string
      | undefined;
    await this.authService.revokeRefreshToken(refreshToken);

    response.clearCookie('accessToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });
    response.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/v1/auth',
    });
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(@GetUserId() userId: string) {
    const user = await this.usersService.findPublicById(userId);

    if (!user) {
      return null;
    }

    const rawAssignments = (((user as any).userRoles || []) as any[]);
    const roleSet = new Set<string>();
    for (const assignment of rawAssignments) {
      const raw = String(assignment.role?.name || '')
        .trim()
        .toUpperCase();
      const perms: string[] = assignment.role?.permissions || [];
      if (perms.includes('platform:*') || raw.startsWith('SUPER_ADMIN')) {
        roleSet.add('SUPER_ADMIN');
      } else if (perms.includes('*') || raw.startsWith('ADMIN')) {
        roleSet.add('ADMIN');
      } else if (raw.startsWith('HOD')) {
        roleSet.add('HOD');
      } else if (raw.startsWith('FACULTY') || raw.startsWith('TEACHER')) {
        roleSet.add('FACULTY');
      } else if (raw.startsWith('FINANCE')) {
        roleSet.add('FINANCE');
      } else if (raw.startsWith('PARENT')) {
        roleSet.add('PARENT');
      } else if (raw.startsWith('STUDENT')) {
        roleSet.add('STUDENT');
      } else if (raw) {
        roleSet.add(raw);
      }
    }
    const roles = Array.from(roleSet);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      avatar: user.avatar,
      isActive: user.isActive,
      createdAt: user.createdAt,
      companyId: user.companyId,
      role: roles[0] || 'STUDENT',
      roles,
      studentId: (user as any).studentProfile?.id,
      departmentId: (user as any).employeeProfile?.departmentId,
    };
  }
}
