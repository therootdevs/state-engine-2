import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class TenantContextGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const tenantId = request.tenantId;

    if (!user) {
      return true;
    }

    if (!user.companyId) {
      throw new UnauthorizedException(
        'Authenticated user is missing company context',
      );
    }

    const roles = (user.roles || []).map((role: string) =>
      String(role || '').toUpperCase(),
    );
    if (roles.includes('SUPER_ADMIN')) {
      return true;
    }

    if (tenantId && tenantId !== user.companyId) {
      throw new ForbiddenException('Tenant context mismatch');
    }

    request.tenantId = tenantId || user.companyId;
    return true;
  }
}
