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
exports.AdmissionsController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const admissions_service_1 = require('@/modules/admissions/services/admissions.service');
const admissions_dto_1 = require('@/modules/admissions/dtos/admissions.dto');
let AdmissionsController = class AdmissionsController {
  constructor(admissionsService) {
    this.admissionsService = admissionsService;
  }
  async createAdmissionApplication(companyId, userId, dto) {
    return this.admissionsService.createAdmissionApplication(
      companyId,
      dto,
      userId,
    );
  }
  async getAdmissionApplications(companyId, status) {
    return this.admissionsService.getAdmissionApplications(companyId, status);
  }
  async updateAdmissionStatus(applicationId, companyId, userId, dto) {
    return this.admissionsService.updateAdmissionStatus(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }
  async convertAdmissionToStudent(applicationId, companyId, userId, dto) {
    return this.admissionsService.convertAdmissionToStudent(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }
  async addAdmissionDocument(applicationId, companyId, userId, dto) {
    return this.admissionsService.addAdmissionDocument(
      applicationId,
      companyId,
      dto,
      userId,
    );
  }
  async verifyAdmissionDocument(documentId, companyId, userId, dto) {
    return this.admissionsService.verifyAdmissionDocument(
      documentId,
      companyId,
      dto,
      userId,
    );
  }
  async upsertStudentCompliance(studentId, companyId, dto) {
    return this.admissionsService.upsertStudentCompliance(
      studentId,
      companyId,
      dto,
    );
  }
  async getStudentCompliance(studentId, companyId) {
    return this.admissionsService.getStudentCompliance(studentId, companyId);
  }
  async upsertParentCommunicationPreference(parentId, companyId, dto) {
    return this.admissionsService.upsertParentCommunicationPreference(
      parentId,
      companyId,
      dto,
    );
  }
  async getParentCommunicationPreference(parentId, companyId) {
    return this.admissionsService.getParentCommunicationPreference(
      parentId,
      companyId,
    );
  }
  async createParent(companyId, createParentDto) {
    return this.admissionsService.createParent(companyId, createParentDto);
  }
  async getAllParents(companyId, skip = 0, take = 10) {
    const parents = await this.admissionsService.getParentsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.admissionsService.getParentsCountForCompany(companyId);
    return {
      data: parents,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getParent(parentId, companyId) {
    return this.admissionsService.getParent(parentId, companyId);
  }
  async updateParent(parentId, companyId, updateParentDto) {
    return this.admissionsService.updateParent(
      parentId,
      companyId,
      updateParentDto,
    );
  }
  async deleteParent(parentId, companyId) {
    return this.admissionsService.deleteParent(parentId, companyId);
  }
  async getParentStudents(parentId, companyId) {
    return this.admissionsService.getParentStudents(parentId, companyId);
  }
};
exports.AdmissionsController = AdmissionsController;
__decorate(
  [
    (0, common_1.Post)('applications'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      admissions_dto_1.CreateAdmissionApplicationDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'createAdmissionApplication',
  null,
);
__decorate(
  [
    (0, common_1.Get)('applications'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getAdmissionApplications',
  null,
);
__decorate(
  [
    (0, common_1.Put)('applications/:id/status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      admissions_dto_1.UpdateAdmissionStatusDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'updateAdmissionStatus',
  null,
);
__decorate(
  [
    (0, common_1.Post)('applications/:id/convert-to-student'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      admissions_dto_1.ConvertAdmissionToStudentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'convertAdmissionToStudent',
  null,
);
__decorate(
  [
    (0, common_1.Post)('applications/:id/documents'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      admissions_dto_1.CreateAdmissionDocumentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'addAdmissionDocument',
  null,
);
__decorate(
  [
    (0, common_1.Put)('documents/:id/verify'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      admissions_dto_1.VerifyAdmissionDocumentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'verifyAdmissionDocument',
  null,
);
__decorate(
  [
    (0, common_1.Put)('students/:studentId/compliance'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      admissions_dto_1.UpsertStudentComplianceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'upsertStudentCompliance',
  null,
);
__decorate(
  [
    (0, common_1.Get)('students/:studentId/compliance'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getStudentCompliance',
  null,
);
__decorate(
  [
    (0, common_1.Put)('parents/:id/preferences'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      admissions_dto_1.UpsertParentCommunicationPreferenceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'upsertParentCommunicationPreference',
  null,
);
__decorate(
  [
    (0, common_1.Get)('parents/:id/preferences'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getParentCommunicationPreference',
  null,
);
__decorate(
  [
    (0, common_1.Post)('parents'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, admissions_dto_1.CreateParentDto]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'createParent',
  null,
);
__decorate(
  [
    (0, common_1.Get)('parents'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getAllParents',
  null,
);
__decorate(
  [
    (0, common_1.Get)('parents/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getParent',
  null,
);
__decorate(
  [
    (0, common_1.Put)('parents/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      admissions_dto_1.UpdateParentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'updateParent',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('parents/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'deleteParent',
  null,
);
__decorate(
  [
    (0, common_1.Get)('parents/:id/students'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AdmissionsController.prototype,
  'getParentStudents',
  null,
);
exports.AdmissionsController = AdmissionsController = __decorate(
  [
    (0, common_1.Controller)('admissions'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [admissions_service_1.AdmissionsService]),
  ],
  AdmissionsController,
);
//# sourceMappingURL=admissions.controller.js.map
