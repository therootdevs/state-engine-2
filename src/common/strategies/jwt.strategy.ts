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
    });
  }

  async validate(payload: any) {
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

      if ((assignment.role?.permissions || []).includes('*')) {
        roles.add('ADMIN');
      }
    }

    return {
      id: user.id,
      email: user.email,
      companyId: user.companyId,
      roles: Array.from(roles),
      sessionId: payload?.sessionId,
    };
  }
}
