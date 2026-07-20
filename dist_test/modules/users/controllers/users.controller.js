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
exports.UsersController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const users_service_1 = require('@/modules/users/services/users.service');
const user_dto_1 = require('@/modules/users/dtos/user.dto');
let UsersController = class UsersController {
  constructor(usersService) {
    this.usersService = usersService;
  }
  async getAllUsers(companyId, skip = 0, take = 10) {
    const users = await this.usersService.getUsersForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count = await this.usersService.getUsersCountForCompany(companyId);
    return {
      data: users,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getUserById(id) {
    const user = await this.usersService.findById(id);
    if (!user) {
      throw new common_1.NotFoundException('User not found');
    }
    return user;
  }
  async createUser(createUserDto) {
    return this.usersService.create(createUserDto);
  }
  async updateUser(id, updateUserDto) {
    return this.usersService.updateUser(id, updateUserDto);
  }
  async updatePassword(id, updatePasswordDto) {
    return this.usersService.updatePassword(id, updatePasswordDto.newPassword);
  }
  async assignRole(userId, roleId, companyId) {
    return this.usersService.assignRole(userId, roleId, companyId);
  }
  async removeRole(userId, roleId) {
    return this.usersService.removeRole(userId, roleId);
  }
  async deleteUser(id) {
    return this.usersService.deleteUser(id);
  }
  async deactivateUser(id) {
    return this.usersService.deactivateUser(id);
  }
  async activateUser(id) {
    return this.usersService.activateUser(id);
  }
};
exports.UsersController = UsersController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'getAllUsers',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'getUserById',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [user_dto_1.CreateUserDto]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'createUser',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, user_dto_1.UpdateUserDto]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'updateUser',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id/password'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, user_dto_1.UpdatePasswordDto]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'updatePassword',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':userId/roles/:roleId'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Param)('roleId')),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'assignRole',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':userId/roles/:roleId'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Param)('roleId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'removeRole',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'deleteUser',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/deactivate'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'deactivateUser',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/activate'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  UsersController.prototype,
  'activateUser',
  null,
);
exports.UsersController = UsersController = __decorate(
  [
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [users_service_1.UsersService]),
  ],
  UsersController,
);
//# sourceMappingURL=users.controller.js.map
