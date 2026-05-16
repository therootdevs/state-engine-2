import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { DataScopeService } from '@/common/services/data-scope.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private readonly dataScopeService: DataScopeService,
  ) {}

  async findOne(email: string) {
    const normalizedEmail = email.trim().toLowerCase();

    return this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        employeeProfile: true,
      },
    });
  }

  async findByLoginIdentifier(identifier: string) {
    const trimmed = identifier.trim();
    const normalizedEmail = trimmed.toLowerCase();
    const normalizedEmployeeLogin = trimmed.toUpperCase();
    const normalizedStudentLogin = trimmed.toUpperCase();
    const normalizedErpLogin = trimmed.toLowerCase();

    return this.prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          {
            employeeProfile: {
              is: { employeeLoginId: normalizedEmployeeLogin },
            },
          },
          {
            studentProfile: {
              is: {
                OR: [
                  { registrationNo: normalizedStudentLogin },
                  { erpLoginId: normalizedErpLogin },
                ],
              },
            },
          },
        ],
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        employeeProfile: true,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: true,
        studentProfile: true,
        employeeProfile: true,
      },
    });
  }

  async findPublicById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        isActive: true,
        lastLogin: true,
        companyId: true,
        createdAt: true,
        updatedAt: true,
        userRoles: {
          include: {
            role: true,
          },
        },
        employeeProfile: true,
        studentProfile: true,
      },
    });
  }

  async getUsersForCompany(
    companyId: string,
    skip = 0,
    take = 10,
    requesterUserId?: string,
  ) {
    const where: any = { companyId };
    if (requesterUserId) {
      const scope = await this.dataScopeService.getScope(
        companyId,
        requesterUserId,
        'users',
      );
      if (scope === 'SELF') {
        where.id = requesterUserId;
      } else if (scope === 'DEPARTMENT') {
        const requester = await this.prisma.user.findUnique({
          where: { id: requesterUserId },
          select: { employeeProfile: { select: { departmentId: true } } },
        });
        const deptId = requester?.employeeProfile?.departmentId;
        if (deptId) {
          where.employeeProfile = { is: { departmentId: deptId } };
        } else {
          where.id = requesterUserId;
        }
      }
    }

    return this.prisma.user.findMany({
      where,
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    companyId: string;
    roleId?: string;
  }) {
    const normalizedEmail = data.email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(data.password, 10);

    try {
      return await this.prisma.user.create({
        data: {
          id: uuidv4(),
          email: normalizedEmail,
          password: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          companyId: data.companyId,
          userRoles: data.roleId
            ? {
                create: [
                  {
                    id: uuidv4(),
                    roleId: data.roleId,
                    companyId: data.companyId,
                  },
                ],
              }
            : undefined,
        },
        include: {
          userRoles: true,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async updateUser(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      avatar?: string;
    },
  ) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        userRoles: true,
      },
    });
  }

  async updatePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const isSameAsCurrent = await bcrypt.compare(newPassword, user.password);
    if (isSameAsCurrent) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    return this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });
  }

  async assignRole(userId: string, roleId: string, companyId: string) {
    const [user, role, existing] = await Promise.all([
      this.prisma.user.findFirst({
        where: { id: userId, companyId },
        select: { id: true },
      }),
      this.prisma.role.findFirst({
        where: { id: roleId, companyId },
        select: { id: true },
      }),
      this.prisma.userRoleAssignment.findFirst({
        where: { userId, roleId, companyId },
        select: { id: true },
      }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found for this company');
    }

    if (!role) {
      throw new NotFoundException('Role not found for this company');
    }

    if (existing) {
      throw new ConflictException('Role already assigned to this user');
    }

    return this.prisma.userRoleAssignment.create({
      data: {
        id: uuidv4(),
        userId,
        roleId,
        companyId,
      },
    });
  }

  async removeRole(userId: string, roleId: string, companyId: string) {
    return this.prisma.userRoleAssignment.deleteMany({
      where: {
        userId,
        roleId,
        companyId,
      },
    });
  }

  async deactivateUser(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async activateUser(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async deleteUser(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async getUsersCountForCompany(companyId: string): Promise<number> {
    return this.prisma.user.count({
      where: { companyId },
    });
  }

  async adminResetPassword(
    companyId: string,
    userId: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('User not found');
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
      select: { id: true, email: true, updatedAt: true },
    });
  }

  async bulkCreateUsersFromCsv(
    companyId: string,
    csvContent: string,
    defaultPassword: string,
    roleName = 'STUDENT',
  ) {
    const role = await this.prisma.role.findFirst({
      where: { companyId, name: roleName },
      select: { id: true },
    });
    if (!role) throw new NotFoundException(`Role ${roleName} not found`);

    const lines = csvContent
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      return { created: 0, skipped: 0, errors: ['CSV has no data rows'] };
    }

    const [header, ...rows] = lines;
    const columns = header.split(',').map((x) => x.trim().toLowerCase());
    const emailIx = columns.indexOf('email');
    const firstIx = columns.indexOf('firstname');
    const lastIx = columns.indexOf('lastname');
    if (emailIx < 0 || firstIx < 0 || lastIx < 0) {
      return {
        created: 0,
        skipped: rows.length,
        errors: ['CSV headers must include: email,firstName,lastName'],
      };
    }

    const hash = await bcrypt.hash(defaultPassword, 10);
    let created = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const row of rows) {
      const cells = row.split(',').map((x) => x.trim());
      const email = String(cells[emailIx] || '').toLowerCase();
      const firstName = String(cells[firstIx] || '');
      const lastName = String(cells[lastIx] || '');
      if (!email || !firstName || !lastName) {
        skipped += 1;
        errors.push(`Skipped row: ${row}`);
        continue;
      }
      try {
        const user = await this.prisma.user.create({
          data: {
            id: uuidv4(),
            email,
            password: hash,
            firstName,
            lastName,
            companyId,
          },
          select: { id: true },
        });
        await this.prisma.userRoleAssignment.create({
          data: {
            id: uuidv4(),
            userId: user.id,
            roleId: role.id,
            companyId,
          },
        });
        created += 1;
      } catch (error) {
        skipped += 1;
        errors.push(`Skipped ${email}: duplicate/invalid`);
      }
    }

    return { created, skipped, errors };
  }
}
