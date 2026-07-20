import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '@/modules/users/services/users.service';
import { PrismaService } from '@/common/database/prisma.service';
import {
  LoginDto,
  RegisterDto,
  CreateUserDto,
  AuthResponseDto,
} from '@/modules/auth/dtos/auth.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly failedLoginAttempts = new Map<
    string,
    { count: number; blockedUntil?: number }
  >();
  private readonly maxFailedAttempts = 5;
  private readonly blockDurationMs = 15 * 60 * 1000;
  private readonly refreshTtlMs = 30 * 24 * 60 * 60 * 1000;
  private readonly permissionFeatures = [
    'attendance',
    'finance',
    'students',
    'campus.feedback',
    'campus.lms',
    'campus.inventory',
    'campus.mentoring',
    'campus.tnp',
    'campus.hostel',
    'campus.certificates',
    'campus.id_cards',
    'campus.leave',
  ];

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  private normalizeRole(role: unknown): string {
    return String(role || '')
      .trim()
      .toUpperCase();
  }

  private resolveCanonicalRoleFromAssignment(assignment: any): string | null {
    const raw = this.normalizeRole(assignment?.role?.name);
    const perms: string[] = assignment?.role?.permissions || [];

    if (perms.includes('platform:*') || raw.startsWith('SUPER_ADMIN')) {
      return 'SUPER_ADMIN';
    }
    if (perms.includes('*') || raw.startsWith('ADMIN')) {
      return 'ADMIN';
    }
    if (raw.startsWith('HOD')) return 'HOD';
    if (raw.startsWith('FACULTY') || raw.startsWith('TEACHER'))
      return 'FACULTY';
    if (raw.startsWith('FINANCE')) return 'FINANCE';
    if (raw.startsWith('PARENT')) return 'PARENT';
    if (raw.startsWith('STUDENT')) return 'STUDENT';

    return raw || null;
  }

  private resolveCanonicalRoles(assignments: any[]): string[] {
    const roles = new Set<string>();
    for (const assignment of assignments || []) {
      const role = this.resolveCanonicalRoleFromAssignment(assignment);
      if (role) roles.add(role);
    }
    return Array.from(roles);
  }

  private extractRoles(user: { userRoles?: any[] }): string[] {
    return this.resolveCanonicalRoles((user.userRoles || []) as any[]);
  }

  async login(
    loginDto: LoginDto,
    metadata?: { ipAddress?: string },
  ): Promise<AuthResponseDto> {
    const { password } = loginDto;
    const identifier = loginDto.identifier || loginDto.email;

    if (!identifier) {
      throw new UnauthorizedException('Email or employee login ID is required');
    }

    const loginKey = `${identifier.toLowerCase()}|${metadata?.ipAddress || 'unknown'}`;
    this.assertNotRateLimited(loginKey);

    this.logger.log(`User login attempt: ${identifier}`);

    const user = await this.usersService.findByLoginIdentifier(identifier);
    if (!user) {
      this.recordFailedLogin(loginKey);
      this.logger.warn(`Login failed: User not found - ${identifier}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.recordFailedLogin(loginKey);
      this.logger.warn(`Login failed: Invalid password - ${identifier}`);
      throw new UnauthorizedException('Invalid email or password');
    }
    this.clearFailedLogin(loginKey);

    await this.ensureDefaultRolePermissions(user.companyId);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const roles = this.extractRoles(user as any);
    const hasAdminRole = roles.includes('ADMIN');
    if (hasAdminRole) {
      const security = await (
        this.prisma as any
      ).adminUserSecuritySetting.findUnique({
        where: { userId: user.id },
      });
      if (security?.twoFactorEnabled) {
        const otpCode = String(Math.floor(100000 + Math.random() * 900000));
        const challenge = await (this.prisma as any).adminOtpChallenge.create({
          data: {
            id: uuidv4(),
            companyId: user.companyId,
            userId: user.id,
            otpCode,
            purpose: 'LOGIN_2FA',
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
          },
        });
        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          companyId: user.companyId,
          roles,
          twoFactorRequired: true,
          otpChallengeId: challenge.id,
        };
      }
    }

    const sessionId = uuidv4();
    await (this.prisma as any).adminSession.create({
      data: {
        id: sessionId,
        companyId: user.companyId,
        userId: user.id,
        isActive: true,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const accessToken = this.signAccessToken(user, sessionId);
    const refreshToken = await this.issueRefreshToken(
      user.id,
      user.companyId,
      sessionId,
    );

    this.logger.log(`User logged in successfully: ${identifier}`);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId,
      roles,
      accessToken,
      refreshToken,
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const {
      email,
      password,
      firstName,
      lastName,
      companyId: providedCompanyId,
    } = registerDto;

    this.logger.log(`User registration attempt: ${email}`);

    // Check if user already exists
    const existingUser = await this.usersService.findOne(email);
    if (existingUser) {
      this.logger.warn(`Registration failed: User already exists - ${email}`);
      throw new ConflictException('User with this email already exists');
    }

    // Use provided company ID or get default company
    let companyId = providedCompanyId;
    if (!companyId) {
      const defaultCompany = await this.prisma.company.findFirst();
      if (!defaultCompany) {
        this.logger.warn(`Registration failed: No company found`);
        throw new ConflictException('No company available for registration');
      }
      companyId = defaultCompany.id;
      this.logger.log(`Using default company: ${companyId}`);
    }

    // Check if company exists
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      this.logger.warn(`Registration failed: Company not found - ${companyId}`);
      throw new ConflictException('Company does not exist');
    }

    await this.ensureDefaultRolePermissions(companyId);

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with STUDENT role by default
    const studentRole = await this.prisma.role.findFirst({
      where: { name: 'STUDENT', companyId },
    });

    const user = await this.prisma.user.create({
      data: {
        id: uuidv4(),
        email,
        password: hashedPassword,
        firstName,
        lastName,
        companyId,
        userRoles: {
          create: studentRole
            ? [
                {
                  id: uuidv4(),
                  roleId: studentRole.id,
                  companyId,
                },
              ]
            : [],
        },
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    const sessionId = uuidv4();
    await (this.prisma as any).adminSession.create({
      data: {
        id: sessionId,
        companyId: user.companyId,
        userId: user.id,
        isActive: true,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    const accessToken = this.signAccessToken(user, sessionId);
    const refreshToken = await this.issueRefreshToken(
      user.id,
      user.companyId,
      sessionId,
    );

    this.logger.log(`User registered successfully: ${email}`);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId,
      roles: this.extractRoles(user as any),
      accessToken,
      refreshToken,
    };
  }

  async createUser(createUserDto: CreateUserDto): Promise<AuthResponseDto> {
    const {
      email,
      password,
      firstName = 'User',
      lastName = 'Account',
      role = 'STUDENT',
      companyId: providedCompanyId,
    } = createUserDto;

    this.logger.log(`User creation attempt: ${email}`);

    // Check if user already exists
    const existingUser = await this.usersService.findOne(email);
    if (existingUser) {
      this.logger.warn(`User creation failed: User already exists - ${email}`);
      throw new ConflictException('User with this email already exists');
    }

    // Use provided company ID or get default company
    let companyId = providedCompanyId;
    if (!companyId) {
      const defaultCompany = await this.prisma.company.findFirst();
      if (!defaultCompany) {
        this.logger.warn(`User creation failed: No company found`);
        throw new ConflictException('No company available for user creation');
      }
      companyId = defaultCompany.id;
      this.logger.log(`Using default company: ${companyId}`);
    }

    // Check if company exists
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      this.logger.warn(
        `User creation failed: Company not found - ${companyId}`,
      );
      throw new ConflictException('Company does not exist');
    }

    await this.ensureDefaultRolePermissions(companyId);

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get the specified role
    const userRole = await this.prisma.role.findFirst({
      where: { name: role, companyId },
    });

    if (!userRole) {
      this.logger.warn(`User creation failed: Role not found - ${role}`);
      throw new ConflictException(`Role "${role}" does not exist`);
    }

    const user = await this.prisma.user.create({
      data: {
        id: uuidv4(),
        email,
        password: hashedPassword,
        firstName,
        lastName,
        companyId,
        userRoles: {
          create: [
            {
              id: uuidv4(),
              roleId: userRole.id,
              companyId,
            },
          ],
        },
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    const sessionId = uuidv4();
    await (this.prisma as any).adminSession.create({
      data: {
        id: sessionId,
        companyId: user.companyId,
        userId: user.id,
        isActive: true,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    const accessToken = this.signAccessToken(user, sessionId);
    const refreshToken = await this.issueRefreshToken(
      user.id,
      user.companyId,
      sessionId,
    );

    this.logger.log(`User created successfully: ${email}`);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId,
      roles: this.extractRoles(user as any),
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<AuthResponseDto> {
    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const hashedToken = this.hashToken(refreshToken);
    const tokenRecord = await (this.prisma as any).authRefreshToken.findFirst({
      where: {
        userId: payload.id,
        companyId: payload.companyId,
        tokenHash: hashedToken,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
    });
    if (!tokenRecord) {
      throw new UnauthorizedException('Refresh token is revoked or expired');
    }

    const session = await (this.prisma as any).adminSession.findUnique({
      where: { id: payload.sessionId },
    });
    if (!session || !session.isActive || session.revokedAt) {
      throw new UnauthorizedException('Session is no longer active');
    }

    const user = await this.usersService.findById(payload.id);
    if (!user || user.companyId !== payload.companyId || !user.isActive) {
      throw new UnauthorizedException('User no longer active');
    }

    await (this.prisma as any).authRefreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    const nextAccessToken = this.signAccessToken(user, payload.sessionId);
    const nextRefreshToken = await this.issueRefreshToken(
      user.id,
      user.companyId,
      payload.sessionId,
    );

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId,
      roles: this.extractRoles(user as any),
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
    };
  }

  validateToken(token: string): any {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      this.logger.warn(`Token validation failed: ${(error as Error).message}`);
      throw new UnauthorizedException('Invalid token');
    }
  }

  async revokeSession(sessionId?: string) {
    if (!sessionId) return { count: 0 };
    return (this.prisma as any).adminSession.updateMany({
      where: { id: sessionId },
      data: { isActive: false, revokedAt: new Date() },
    });
  }

  async revokeRefreshToken(refreshToken?: string) {
    if (!refreshToken) return { count: 0 };
    const hashedToken = this.hashToken(refreshToken);
    return (this.prisma as any).authRefreshToken.updateMany({
      where: { tokenHash: hashedToken },
      data: { revokedAt: new Date() },
    });
  }

  async upsertRolePermission(
    companyId: string,
    roleName: string,
    payload: {
      feature: string;
      canView?: boolean;
      canCreate?: boolean;
      canUpdate?: boolean;
      canDelete?: boolean;
      dataScope?: string;
    },
  ) {
    const role = await this.prisma.role.findFirst({
      where: {
        companyId,
        name: roleName,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role ${roleName} not found`);
    }

    return this.prisma.rolePermission.upsert({
      where: {
        roleId_companyId_feature: {
          roleId: role.id,
          companyId,
          feature: payload.feature,
        },
      },
      update: {
        canView: payload.canView,
        canCreate: payload.canCreate,
        canUpdate: payload.canUpdate,
        canDelete: payload.canDelete,
        dataScope: payload.dataScope,
      },
      create: {
        id: uuidv4(),
        roleId: role.id,
        companyId,
        feature: payload.feature,
        canView: payload.canView ?? false,
        canCreate: payload.canCreate ?? false,
        canUpdate: payload.canUpdate ?? false,
        canDelete: payload.canDelete ?? false,
        dataScope: payload.dataScope || 'ALL',
      },
    });
  }

  async getRolePermissions(companyId: string, roleName?: string) {
    return this.prisma.rolePermission.findMany({
      where: {
        companyId,
        role: roleName
          ? {
              is: {
                name: roleName,
              },
            }
          : undefined,
      },
      include: {
        role: true,
      },
      orderBy: [{ role: { name: 'asc' } }, { feature: 'asc' }],
    });
  }

  async getUserCapabilities(userId: string, companyId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    const canonicalRoles = this.resolveCanonicalRoles(
      ((user as any).userRoles || []) as any[],
    );
    const roleNames = (((user as any).userRoles || []) as any[])
      .map((r) => r.role?.name)
      .filter(Boolean);

    let permissions = await (this.prisma as any).rolePermission.findMany({
      where: {
        companyId,
        role: {
          is: {
            name: {
              in: roleNames,
            },
          },
        },
      },
    });

    // Fallback for tenant-specific role naming where explicit rolePermission rows are missing.
    if (!permissions.length) {
      const matrix = this.buildDefaultRoleMatrix() as Record<string, any[]>;
      permissions = canonicalRoles.flatMap((role) =>
        (matrix[role] || []).map((rule) => ({
          feature: rule.feature,
          canView: !!rule.canView,
          canCreate: !!rule.canCreate,
          canUpdate: !!rule.canUpdate,
          canDelete: !!rule.canDelete,
          dataScope: rule.dataScope || 'ALL',
        })),
      );
    }

    const capabilityByFeature: Record<string, any> = {};
    for (const permission of permissions) {
      if (!capabilityByFeature[permission.feature]) {
        capabilityByFeature[permission.feature] = {
          feature: permission.feature,
          canView: false,
          canCreate: false,
          canUpdate: false,
          canDelete: false,
          dataScopes: [] as string[],
        };
      }

      capabilityByFeature[permission.feature].canView ||= permission.canView;
      capabilityByFeature[permission.feature].canCreate ||=
        permission.canCreate;
      capabilityByFeature[permission.feature].canUpdate ||=
        permission.canUpdate;
      capabilityByFeature[permission.feature].canDelete ||=
        permission.canDelete;

      if (
        !capabilityByFeature[permission.feature].dataScopes.includes(
          permission.dataScope,
        )
      ) {
        capabilityByFeature[permission.feature].dataScopes.push(
          permission.dataScope,
        );
      }
    }

    return {
      userId,
      roles: canonicalRoles.length ? canonicalRoles : roleNames,
      capabilities: Object.values(capabilityByFeature),
    };
  }

  async bootstrapDefaultPermissions(companyId: string) {
    await this.ensureDefaultRolePermissions(companyId);
    return this.getRolePermissions(companyId);
  }

  private buildDefaultRoleMatrix() {
    const allFeatures = this.permissionFeatures;

    const adminRules = allFeatures.map((feature) => ({
      feature,
      canView: true,
      canCreate: true,
      canUpdate: true,
      canDelete: true,
      dataScope: 'ALL',
    }));

    const hodRules = allFeatures.map((feature) => ({
      feature,
      canView: true,
      canCreate: true,
      canUpdate: true,
      canDelete: false,
      dataScope: 'DEPARTMENT',
    }));

    const facultyRules = [
      {
        feature: 'attendance',
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        dataScope: 'SECTION',
      },
      {
        feature: 'finance',
        canView: true,
        canCreate: false,
        canUpdate: true,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'students',
        canView: true,
        canCreate: false,
        canUpdate: true,
        canDelete: false,
        dataScope: 'SECTION',
      },
      {
        feature: 'campus.feedback',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.lms',
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.inventory',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.mentoring',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.tnp',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.hostel',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
      {
        feature: 'campus.certificates',
        canView: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'NONE',
      },
      {
        feature: 'campus.id_cards',
        canView: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'NONE',
      },
      {
        feature: 'campus.leave',
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        dataScope: 'DEPARTMENT',
      },
    ];

    const studentRules = [
      {
        feature: 'attendance',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'finance',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'students',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.feedback',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.lms',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.inventory',
        canView: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'NONE',
      },
      {
        feature: 'campus.mentoring',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.tnp',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.hostel',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.certificates',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.id_cards',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'campus.leave',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
    ];

    const financeOfficeRules = [
      {
        feature: 'finance',
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        dataScope: 'ALL',
      },
    ];

    const parentRules = [
      {
        feature: 'attendance',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'finance',
        canView: true,
        canCreate: true,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
      {
        feature: 'students',
        canView: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        dataScope: 'OWN',
      },
    ];

    return {
      ADMIN: adminRules,
      HOD: hodRules,
      FACULTY: facultyRules,
      STUDENT: studentRules,
      FINANCE: financeOfficeRules,
      PARENT: parentRules,
    };
  }

  private async ensureDefaultRolePermissions(companyId: string) {
    const matrix = this.buildDefaultRoleMatrix();
    const roles = await this.prisma.role.findMany({
      where: { companyId },
    });

    if (!roles.length) return;

    const upserts = roles.flatMap((role) => {
      const normalized = this.normalizeRole(role.name);
      const roleKey = normalized.startsWith('SUPER_ADMIN')
        ? 'ADMIN'
        : normalized.startsWith('ADMIN')
          ? 'ADMIN'
          : normalized.startsWith('HOD')
            ? 'HOD'
            : normalized.startsWith('FACULTY') ||
                normalized.startsWith('TEACHER')
              ? 'FACULTY'
              : normalized.startsWith('STUDENT')
                ? 'STUDENT'
                : normalized.startsWith('FINANCE')
                  ? 'FINANCE'
                  : normalized.startsWith('PARENT')
                    ? 'PARENT'
                    : null;

      if (!roleKey) return [];
      const rules = (matrix as any)[roleKey] || [];

      return rules.map((rule: any) =>
        (this.prisma as any).rolePermission.upsert({
          where: {
            roleId_companyId_feature: {
              roleId: role.id,
              companyId,
              feature: rule.feature,
            },
          },
          update: {
            canView: rule.canView,
            canCreate: rule.canCreate,
            canUpdate: rule.canUpdate,
            canDelete: rule.canDelete,
            dataScope: rule.dataScope,
          },
          create: {
            id: uuidv4(),
            roleId: role.id,
            companyId,
            feature: rule.feature,
            canView: rule.canView,
            canCreate: rule.canCreate,
            canUpdate: rule.canUpdate,
            canDelete: rule.canDelete,
            dataScope: rule.dataScope,
          },
        }),
      );
    });

    if (upserts.length) {
      await this.prisma.$transaction(upserts);
    }
  }

  private signAccessToken(user: any, sessionId: string): string {
    return this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
        companyId: user.companyId,
        sessionId,
      },
      { expiresIn: 86400 },
    );
  }

  private async issueRefreshToken(
    userId: string,
    companyId: string,
    sessionId: string,
  ): Promise<string> {
    const refreshToken = this.jwtService.sign(
      {
        id: userId,
        companyId,
        sessionId,
        tokenType: 'refresh',
      },
      {
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        expiresIn: `${this.refreshTtlMs}ms`,
      },
    );

    await (this.prisma as any).authRefreshToken.create({
      data: {
        id: uuidv4(),
        userId,
        companyId,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });
    return refreshToken;
  }

  private hashToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  private assertNotRateLimited(key: string) {
    const record = this.failedLoginAttempts.get(key);
    if (!record?.blockedUntil) return;
    if (Date.now() < record.blockedUntil) {
      throw new HttpException(
        'Too many failed login attempts. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    this.failedLoginAttempts.delete(key);
  }

  private recordFailedLogin(key: string) {
    const existing = this.failedLoginAttempts.get(key) || { count: 0 };
    const nextCount = existing.count + 1;
    const blockedUntil =
      nextCount >= this.maxFailedAttempts
        ? Date.now() + this.blockDurationMs
        : undefined;
    this.failedLoginAttempts.set(key, { count: nextCount, blockedUntil });
  }

  private clearFailedLogin(key: string) {
    this.failedLoginAttempts.delete(key);
  }
}
