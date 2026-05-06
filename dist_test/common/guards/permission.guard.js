"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_service_1 = require("@/common/database/prisma.service");
const permission_decorator_1 = require("@/common/decorators/permission.decorator");
let PermissionGuard = class PermissionGuard {
    constructor(reflector, prisma) {
        this.reflector = reflector;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return false;
        }
        if ((user.roles || []).includes('ADMIN')) {
            return true;
        }
        const metadata = this.reflector.get(permission_decorator_1.PERMISSION_METADATA_KEY, context.getHandler());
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
            throw new common_1.ForbiddenException(`Access denied for feature ${requirement.feature}`);
        }
        const isAllowed = permissions.some((permission) => {
            if (requirement.action === 'view')
                return !!permission.canView;
            if (requirement.action === 'create')
                return !!permission.canCreate;
            if (requirement.action === 'update')
                return !!permission.canUpdate;
            if (requirement.action === 'delete')
                return !!permission.canDelete;
            return false;
        });
        if (!isAllowed) {
            throw new common_1.ForbiddenException(`Access denied: ${requirement.action.toUpperCase()} on ${requirement.feature}`);
        }
        return true;
    }
    derivePermissionFromRequest(request) {
        const method = String(request.method || '').toUpperCase();
        const path = String(request.route?.path || request.path || '').replace(/^\/+/, '');
        const parts = path.split('/').filter(Boolean);
        if (parts[0] === 'api') {
            parts.shift();
        }
        if (!parts.length)
            return null;
        let feature = parts[0];
        if (feature === 'campus' && parts[1]) {
            feature = `campus.${parts[1].replace(/-/g, '_')}`;
        }
        const actionMap = {
            GET: 'view',
            POST: 'create',
            PUT: 'update',
            PATCH: 'update',
            DELETE: 'delete',
        };
        const action = actionMap[method];
        if (!action)
            return null;
        return { feature, action };
    }
};
exports.PermissionGuard = PermissionGuard;
exports.PermissionGuard = PermissionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        prisma_service_1.PrismaService])
], PermissionGuard);
//# sourceMappingURL=permission.guard.js.map