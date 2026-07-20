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
exports.EmployeesController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const employees_service_1 = require('@/modules/employees/services/employees.service');
const employee_dto_1 = require('@/modules/employees/dtos/employee.dto');
let EmployeesController = class EmployeesController {
  constructor(employeesService) {
    this.employeesService = employeesService;
  }
  async createEmployee(companyId, createEmployeeDto) {
    return this.employeesService.createEmployee(companyId, createEmployeeDto);
  }
  async getEmployeeStats(companyId) {
    return this.employeesService.getEmployeeStats(companyId);
  }
  async getEmployeeIdPreview(companyId, departmentId) {
    return this.employeesService.getEmployeeIdPreview(companyId, departmentId);
  }
  async getAllEmployees(
    companyId,
    skip = 0,
    take = 20,
    search,
    departmentId,
    isActive,
  ) {
    const employees = await this.employeesService.getEmployeesForCompany(
      companyId,
      Number(skip),
      Number(take),
      search,
      departmentId,
      isActive,
    );
    const total = await this.employeesService.getEmployeesCountForCompany(
      companyId,
      search,
      departmentId,
      isActive,
    );
    return {
      data: employees,
      pagination: {
        total,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getEmployeeById(employeeId, companyId) {
    return this.employeesService.getEmployeeById(employeeId, companyId);
  }
  async updateEmployee(employeeId, companyId, updateEmployeeDto) {
    return this.employeesService.updateEmployee(
      employeeId,
      companyId,
      updateEmployeeDto,
    );
  }
  async updateEmployeeStatus(employeeId, companyId, statusDto) {
    return this.employeesService.updateEmployeeStatus(
      employeeId,
      companyId,
      statusDto.isActive,
    );
  }
};
exports.EmployeesController = EmployeesController;
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, employee_dto_1.CreateEmployeeDto]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'createEmployee',
  null,
);
__decorate(
  [
    (0, common_1.Get)('stats'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'getEmployeeStats',
  null,
);
__decorate(
  [
    (0, common_1.Get)('id-preview/:departmentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('departmentId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'getEmployeeIdPreview',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, common_1.Query)('departmentId')),
    __param(5, (0, common_1.Query)('isActive')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      Object,
      Object,
      String,
      String,
      String,
    ]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'getAllEmployees',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'getEmployeeById',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      employee_dto_1.UpdateEmployeeDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'updateEmployee',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id/status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      employee_dto_1.UpdateEmployeeStatusDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  EmployeesController.prototype,
  'updateEmployeeStatus',
  null,
);
exports.EmployeesController = EmployeesController = __decorate(
  [
    (0, common_1.Controller)('employees'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [employees_service_1.EmployeesService]),
  ],
  EmployeesController,
);
//# sourceMappingURL=employees.controller.js.map
