import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@/modules/users/services/users.service';
import { Request } from 'express';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private usersService: UsersService,
    private prisma: PrismaService,
  ) {
    super({
      // Prefer secure cookie token, but allow Bearer token for API tooling/automation.
      jwtFromRequest: (req: Request) => {
        const cookieToken = req.cookies?.accessToken;
        if (cookieToken) {
          return cookieToken;
        }

        return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
      },
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: any) {
    const tenantHeader = req.headers['x-company-id'];
    const requestedTenantId = Array.isArray(tenantHeader)
      ? tenantHeader[0]
      : tenantHeader;

    if (payload?.sessionId) {
      const session = await (this.prisma as any).adminSession.findUnique({
        where: { id: payload.sessionId },
      });
      if (!session || !session.isActive || session.revokedAt) {
        return null;
      }
    }

    const user = await this.usersService.findOne(payload.email);
    if (!user) {
      return null;
    }

    const normalizeRole = (role: unknown): string =>
      String(role || '')
        .trim()
        .toUpperCase();

    const roles = new Set<string>();

    for (const assignment of user.userRoles || []) {
      const roleName = normalizeRole(assignment.role?.name);
      if (roleName) {
        roles.add(roleName);
      }

      if (roleName.startsWith('SUPER_ADMIN')) {
        roles.add('SUPER_ADMIN');
      }

      if (roleName.startsWith('ADMIN')) {
        roles.add('ADMIN');
      }

      if ((assignment.role?.permissions || []).includes('*')) {
        roles.add('ADMIN');
      }

      if ((assignment.role?.permissions || []).includes('platform:*')) {
        roles.add('SUPER_ADMIN');
      }
    }

    const isSuperAdmin = roles.has('SUPER_ADMIN');
    if (
      requestedTenantId &&
      requestedTenantId !== payload?.companyId &&
      !isSuperAdmin
    ) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      companyId: user.companyId,
      tenantId: requestedTenantId || user.companyId,
      roles: Array.from(roles),
      sessionId: payload?.sessionId,
    };
  }
}
