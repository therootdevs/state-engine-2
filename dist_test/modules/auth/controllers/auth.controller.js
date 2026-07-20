'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.AuthController = void 0;
const common_1 = require('@nestjs/common');
const auth_service_1 = require('@/modules/auth/services/auth.service');
const auth_dto_1 = require('@/modules/auth/dtos/auth.dto');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
let AuthController = class AuthController {
  constructor(authService) {
    this.authService = authService;
  }
  async login(loginDto, response) {
    const authResult = await this.authService.login(loginDto);
    response.cookie('accessToken', authResult.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });
    const { accessToken, ...userInfo } = authResult;
    return userInfo;
  }
  async register(registerDto, response) {
    const authResult = await this.authService.register(registerDto);
    response.cookie('accessToken', authResult.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });
    const { accessToken, ...userInfo } = authResult;
    return userInfo;
  }
  async createUser(createUserDto, response) {
    const authResult = await this.authService.createUser(createUserDto);
    response.cookie('accessToken', authResult.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });
    const { accessToken, ...userInfo } = authResult;
    return userInfo;
  }
  async upsertRolePermission(companyId, body) {
    return this.authService.upsertRolePermission(companyId, body.roleName, {
      feature: body.feature,
      canView: body.canView,
      canCreate: body.canCreate,
      canUpdate: body.canUpdate,
      canDelete: body.canDelete,
      dataScope: body.dataScope,
    });
  }
  async listRolePermissions(companyId, role) {
    return this.authService.getRolePermissions(companyId, role);
  }
  async bootstrapPermissions(companyId) {
    return this.authService.bootstrapDefaultPermissions(companyId);
  }
  async getCurrentUserCapabilities(userId, companyId) {
    return this.authService.getUserCapabilities(userId, companyId);
  }
  async logout(response) {
    response.clearCookie('accessToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });
    return { message: 'Logged out successfully' };
  }
};
exports.AuthController = AuthController;
__decorate(
  [
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.LoginDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'login',
  null,
);
__decorate(
  [
    (0, common_1.Post)('register'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.RegisterDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'register',
  null,
);
__decorate(
  [
    (0, common_1.Post)('users'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.CreateUserDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'createUser',
  null,
);
__decorate(
  [
    (0, common_1.Post)('permissions'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'upsertRolePermission',
  null,
);
__decorate(
  [
    (0, common_1.Get)('permissions'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('role')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'listRolePermissions',
  null,
);
__decorate(
  [
    (0, common_1.Post)('permissions/bootstrap'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'bootstrapPermissions',
  null,
);
__decorate(
  [
    (0, common_1.Get)('capabilities'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, user_id_decorator_1.GetUserId)()),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'getCurrentUserCapabilities',
  null,
);
__decorate(
  [
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'logout',
  null,
);
exports.AuthController = AuthController = __decorate(
  [
    (0, common_1.Controller)('auth'),
    __metadata('design:paramtypes', [auth_service_1.AuthService]),
  ],
  AuthController,
);
//# sourceMappingURL=auth.controller.js.map
