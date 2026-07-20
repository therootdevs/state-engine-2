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
exports.CampusController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const permission_guard_1 = require('@/common/guards/permission.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const permission_decorator_1 = require('@/common/decorators/permission.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const campus_service_1 = require('@/modules/campus/services/campus.service');
const campus_dto_1 = require('@/modules/campus/dtos/campus.dto');
let CampusController = class CampusController {
  constructor(campusService) {
    this.campusService = campusService;
  }
  async createFeedbackForm(companyId, userId, dto) {
    return this.campusService.createFeedbackForm(companyId, dto, userId);
  }
  async listFeedbackForms(companyId) {
    return this.campusService.listFeedbackForms(companyId);
  }
  async addFeedbackQuestion(companyId, formId, dto) {
    return this.campusService.addFeedbackQuestion(companyId, formId, dto);
  }
  async submitFeedback(companyId, formId, dto) {
    return this.campusService.submitFeedback(companyId, formId, dto);
  }
  async getFeedbackResponses(companyId, formId) {
    return this.campusService.getFeedbackResponses(companyId, formId);
  }
  async createLmsMaterial(companyId, dto) {
    return this.campusService.createLmsMaterial(companyId, dto);
  }
  async listLmsMaterials(companyId, subjectCode) {
    return this.campusService.listLmsMaterials(companyId, subjectCode);
  }
  async createInventoryItem(companyId, dto) {
    return this.campusService.createInventoryItem(companyId, dto);
  }
  async listInventoryItems(companyId) {
    return this.campusService.listInventoryItems(companyId);
  }
  async addInventoryLog(companyId, userId, itemId, dto) {
    return this.campusService.addInventoryLog(companyId, itemId, dto, userId);
  }
  async assignMentor(companyId, dto) {
    return this.campusService.assignMentor(companyId, dto);
  }
  async listMentorAssignments(companyId) {
    return this.campusService.listMentorAssignments(companyId);
  }
  async createTnpJob(companyId, dto) {
    return this.campusService.createTnpJob(companyId, dto);
  }
  async listTnpJobs(companyId) {
    return this.campusService.listTnpJobs(companyId);
  }
  async applyTnpJob(companyId, jobId, dto) {
    return this.campusService.applyTnpJob(companyId, jobId, dto);
  }
  async listTnpApplications(companyId) {
    return this.campusService.listTnpApplications(companyId);
  }
  async createHostelBlock(companyId, dto) {
    return this.campusService.createHostelBlock(companyId, dto);
  }
  async listHostelBlocks(companyId) {
    return this.campusService.listHostelBlocks(companyId);
  }
  async createHostelRoom(companyId, dto) {
    return this.campusService.createHostelRoom(companyId, dto);
  }
  async allocateHostel(companyId, dto) {
    return this.campusService.allocateHostel(companyId, dto);
  }
  async listHostelAllocations(companyId) {
    return this.campusService.listHostelAllocations(companyId);
  }
  async createCertificateRequest(companyId, dto) {
    return this.campusService.createCertificateRequest(companyId, dto);
  }
  async sendCertificateOtp(companyId, requestId) {
    return this.campusService.sendCertificateOtp(requestId, companyId);
  }
  async verifyCertificateOtp(companyId, requestId, dto) {
    return this.campusService.verifyCertificateOtp(requestId, companyId, dto);
  }
  async reviewCertificateRequest(companyId, userId, requestId, dto) {
    return this.campusService.reviewCertificateRequest(
      requestId,
      companyId,
      dto,
      userId,
    );
  }
  async listCertificateRequests(companyId, status) {
    return this.campusService.listCertificateRequests(companyId, status);
  }
  async createIdCardTemplate(companyId, dto) {
    return this.campusService.createIdCardTemplate(companyId, dto);
  }
  async generateIdCard(companyId, studentId) {
    return this.campusService.generateIdCard(companyId, studentId);
  }
  async getLatestIdCard(companyId, studentId) {
    return this.campusService.getLatestIdCard(companyId, studentId);
  }
  async createLeaveRequest(companyId, userId, dto) {
    return this.campusService.createLeaveRequest(companyId, userId, dto);
  }
  async listLeaveRequests(companyId, userId, status) {
    return this.campusService.listLeaveRequests(companyId, userId, status);
  }
  async reviewLeaveRequest(companyId, userId, requestId, dto) {
    return this.campusService.reviewLeaveRequest(
      companyId,
      requestId,
      userId,
      dto,
    );
  }
};
exports.CampusController = CampusController;
__decorate(
  [
    (0, common_1.Post)('feedback/forms'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.CreateFeedbackFormDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createFeedbackForm',
  null,
);
__decorate(
  [
    (0, common_1.Get)('feedback/forms'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listFeedbackForms',
  null,
);
__decorate(
  [
    (0, common_1.Post)('feedback/forms/:id/questions'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.AddFeedbackQuestionDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'addFeedbackQuestion',
  null,
);
__decorate(
  [
    (0, common_1.Post)('feedback/forms/:id/submit'),
    (0, roles_decorator_1.Roles)('STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.SubmitFeedbackDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'submitFeedback',
  null,
);
__decorate(
  [
    (0, common_1.Get)('feedback/forms/:id/responses'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'getFeedbackResponses',
  null,
);
__decorate(
  [
    (0, common_1.Post)('lms/materials'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateLmsMaterialDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createLmsMaterial',
  null,
);
__decorate(
  [
    (0, common_1.Get)('lms/materials'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('subjectCode')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listLmsMaterials',
  null,
);
__decorate(
  [
    (0, common_1.Post)('inventory/items'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateInventoryItemDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createInventoryItem',
  null,
);
__decorate(
  [
    (0, common_1.Get)('inventory/items'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listInventoryItems',
  null,
);
__decorate(
  [
    (0, common_1.Post)('inventory/items/:id/logs'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      campus_dto_1.AddInventoryLogDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'addInventoryLog',
  null,
);
__decorate(
  [
    (0, common_1.Post)('mentoring/assignments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateMentorAssignmentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'assignMentor',
  null,
);
__decorate(
  [
    (0, common_1.Get)('mentoring/assignments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listMentorAssignments',
  null,
);
__decorate(
  [
    (0, common_1.Post)('tnp/jobs'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, campus_dto_1.CreateTnpJobDto]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createTnpJob',
  null,
);
__decorate(
  [
    (0, common_1.Get)('tnp/jobs'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listTnpJobs',
  null,
);
__decorate(
  [
    (0, common_1.Post)('tnp/jobs/:id/apply'),
    (0, roles_decorator_1.Roles)('STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.ApplyTnpJobDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'applyTnpJob',
  null,
);
__decorate(
  [
    (0, common_1.Get)('tnp/applications'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listTnpApplications',
  null,
);
__decorate(
  [
    (0, common_1.Post)('hostel/blocks'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateHostelBlockDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createHostelBlock',
  null,
);
__decorate(
  [
    (0, common_1.Get)('hostel/blocks'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listHostelBlocks',
  null,
);
__decorate(
  [
    (0, common_1.Post)('hostel/rooms'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, campus_dto_1.CreateHostelRoomDto]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createHostelRoom',
  null,
);
__decorate(
  [
    (0, common_1.Post)('hostel/allocations'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateHostelAllocationDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'allocateHostel',
  null,
);
__decorate(
  [
    (0, common_1.Get)('hostel/allocations'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listHostelAllocations',
  null,
);
__decorate(
  [
    (0, common_1.Post)('certificates/requests'),
    (0, roles_decorator_1.Roles)('STUDENT', 'ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateCertificateRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createCertificateRequest',
  null,
);
__decorate(
  [
    (0, common_1.Post)('certificates/requests/:id/send-otp'),
    (0, roles_decorator_1.Roles)('STUDENT', 'ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'sendCertificateOtp',
  null,
);
__decorate(
  [
    (0, common_1.Post)('certificates/requests/:id/verify-otp'),
    (0, roles_decorator_1.Roles)('STUDENT', 'ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.VerifyCertificateOtpDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'verifyCertificateOtp',
  null,
);
__decorate(
  [
    (0, common_1.Post)('certificates/requests/:id/review'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      campus_dto_1.ReviewCertificateRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'reviewCertificateRequest',
  null,
);
__decorate(
  [
    (0, common_1.Get)('certificates/requests'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listCertificateRequests',
  null,
);
__decorate(
  [
    (0, common_1.Post)('id-cards/templates'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      campus_dto_1.CreateIdCardTemplateDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createIdCardTemplate',
  null,
);
__decorate(
  [
    (0, common_1.Post)('id-cards/generate/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('studentId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'generateIdCard',
  null,
);
__decorate(
  [
    (0, common_1.Get)('id-cards/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('studentId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'getLatestIdCard',
  null,
);
__decorate(
  [
    (0, common_1.Post)('leave/requests'),
    (0, roles_decorator_1.Roles)('STUDENT', 'FACULTY'),
    (0, permission_decorator_1.Permission)('campus.leave', 'create'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      campus_dto_1.CreateLeaveRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'createLeaveRequest',
  null,
);
__decorate(
  [
    (0, common_1.Get)('leave/requests'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    (0, permission_decorator_1.Permission)('campus.leave', 'view'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Query)('status')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'listLeaveRequests',
  null,
);
__decorate(
  [
    (0, common_1.Post)('leave/requests/:id/review'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, permission_decorator_1.Permission)('campus.leave', 'update'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      campus_dto_1.ReviewLeaveRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  CampusController.prototype,
  'reviewLeaveRequest',
  null,
);
exports.CampusController = CampusController = __decorate(
  [
    (0, common_1.Controller)('campus'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
      permission_guard_1.PermissionGuard,
    ),
    __metadata('design:paramtypes', [campus_service_1.CampusService]),
  ],
  CampusController,
);
//# sourceMappingURL=campus.controller.js.map
