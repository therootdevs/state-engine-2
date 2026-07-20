import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '@/common/database/prisma.service';
import {
  PERMISSION_METADATA_KEY,
  PermissionRequirement,
} from '@/common/decorators/permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    if (
      (user.roles || [])
        .map((role: string) =>
          String(role || '')
            .trim()
            .toUpperCase(),
        )
        .includes('ADMIN')
    ) {
      return true;
    }

    const metadata = this.reflector.get<PermissionRequirement>(
      PERMISSION_METADATA_KEY,
      context.getHandler(),
    );

    const derived = this.derivePermissionFromRequest(request);
    const requirement = metadata || derived;

    if (!requirement) {
      return true;
    }

    const permissions = await this.prisma.rolePermission.findMany({
      where: {
        companyId: user.companyId,
        feature: requirement.feature,
        role: {
          is: {
            name: { in: user.roles || [] },
          },
        },
      },
    });

    if (!permissions.length) {
      throw new ForbiddenException(
        `Access denied for feature ${requirement.feature}`,
      );
    }

    const isAllowed = permissions.some((permission) => {
      if (requirement.action === 'view') return !!permission.canView;
      if (requirement.action === 'create') return !!permission.canCreate;
      if (requirement.action === 'update') return !!permission.canUpdate;
      if (requirement.action === 'delete') return !!permission.canDelete;
      return false;
    });

    if (!isAllowed) {
      throw new ForbiddenException(
        `Access denied: ${requirement.action.toUpperCase()} on ${requirement.feature}`,
      );
    }

    return true;
  }

  private derivePermissionFromRequest(request: {
    method?: string;
    path?: string;
    route?: { path?: string };
  }): PermissionRequirement | null {
    const method = String(request.method || '').toUpperCase();
    const path = String(request.route?.path || request.path || '').replace(
      /^\/+/,
      '',
    );
    const parts = path.split('/').filter(Boolean);

    if (parts[0] === 'api') {
      parts.shift();
    }

    if (parts[0]?.match(/^v\d+$/)) {
      parts.shift();
    }

    if (!parts.length) return null;

    let feature = parts[0];
    if (feature === 'campus' && parts[1]) {
      feature = `campus.${parts[1].replace(/-/g, '_')}`;
    }

    const actionMap: Record<string, PermissionRequirement['action']> = {
      GET: 'view',
      POST: 'create',
      PUT: 'update',
      PATCH: 'update',
      DELETE: 'delete',
    };

    const action = actionMap[method];
    if (!action) return null;

    return { feature, action };
  }
}
