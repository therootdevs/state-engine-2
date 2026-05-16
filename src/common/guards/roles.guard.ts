import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      this.logger.warn('User not found in request');
      throw new ForbiddenException('User not found');
    }

    const normalizeRole = (role: unknown): string =>
      String(role || '')
        .trim()
        .toUpperCase();

    const userRoles = (user.roles || []).map(normalizeRole);
    const normalizedRequiredRoles = requiredRoles.map(normalizeRole);

    const expandedUserRoles = new Set<string>(userRoles);
    if (expandedUserRoles.has('SUPER_ADMIN')) {
      expandedUserRoles.add('ADMIN');
      expandedUserRoles.add('HOD');
      expandedUserRoles.add('FACULTY');
      expandedUserRoles.add('FINANCE');
      expandedUserRoles.add('STUDENT');
      expandedUserRoles.add('PARENT');
    }

    const hasRequiredRole = normalizedRequiredRoles.some((role) =>
      expandedUserRoles.has(role),
    );

    if (!hasRequiredRole) {
      this.logger.warn(
        `User ${user.email} does not have required roles: ${normalizedRequiredRoles.join(', ')}`,
      );
      throw new ForbiddenException(
        `You do not have permission to access this resource. Required roles: ${normalizedRequiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
