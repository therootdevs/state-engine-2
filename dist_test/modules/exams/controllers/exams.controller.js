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
exports.ExamsController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const exams_service_1 = require('@/modules/exams/services/exams.service');
const exams_dto_1 = require('@/modules/exams/dtos/exams.dto');
let ExamsController = class ExamsController {
  constructor(examsService) {
    this.examsService = examsService;
  }
  async createGradingScheme(companyId, dto) {
    return this.examsService.createGradingScheme(companyId, dto);
  }
  async listGradingSchemes(companyId) {
    return this.examsService.listGradingSchemes(companyId);
  }
  async updateGradingScheme(schemeId, companyId, dto) {
    return this.examsService.updateGradingScheme(schemeId, companyId, dto);
  }
  async createExam(companyId, createExamDto) {
    return this.examsService.createExam(companyId, createExamDto);
  }
  async getAllExams(companyId, skip = 0, take = 10) {
    const exams = await this.examsService.getExamsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count = await this.examsService.getExamsCountForCompany(companyId);
    return {
      data: exams,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getExam(examId, companyId) {
    return this.examsService.getExam(examId, companyId);
  }
  async getExamTimetable(examId, companyId) {
    return this.examsService.getExamTimetable(examId, companyId);
  }
  async republishExamNotice(examId, companyId) {
    return this.examsService.republishExamNotice(examId, companyId);
  }
  async getExamsBySubject(subjectId, companyId) {
    return this.examsService.getExamsBySubject(subjectId, companyId);
  }
  async updateExam(examId, companyId, updateExamDto) {
    return this.examsService.updateExam(examId, companyId, updateExamDto);
  }
  async deleteExam(examId, companyId) {
    return this.examsService.deleteExam(examId, companyId);
  }
  async getExamStatistics(examId, companyId) {
    return this.examsService.getExamStatistics(examId, companyId);
  }
  async createResult(companyId, createResultDto) {
    return this.examsService.createResult(companyId, createResultDto);
  }
  async getResult(resultId, companyId) {
    return this.examsService.getResult(resultId, companyId);
  }
  async getResultsByStudent(studentId, companyId) {
    return this.examsService.getResultsByStudent(studentId, companyId);
  }
  async getResultsByExam(examId, companyId) {
    return this.examsService.getResultsByExam(examId, companyId);
  }
  async updateResult(resultId, companyId, updateResultDto) {
    return this.examsService.updateResult(resultId, companyId, updateResultDto);
  }
  async deleteResult(resultId, companyId) {
    return this.examsService.deleteResult(resultId, companyId);
  }
};
exports.ExamsController = ExamsController;
__decorate(
  [
    (0, common_1.Post)('grading-schemes'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      exams_dto_1.CreateGradingSchemeDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'createGradingScheme',
  null,
);
__decorate(
  [
    (0, common_1.Get)('grading-schemes'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'listGradingSchemes',
  null,
);
__decorate(
  [
    (0, common_1.Put)('grading-schemes/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      exams_dto_1.UpdateGradingSchemeDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'updateGradingScheme',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, exams_dto_1.CreateExamDto]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'createExam',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getAllExams',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getExam',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/timetable'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getExamTimetable',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/republish-notice'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'republishExamNotice',
  null,
);
__decorate(
  [
    (0, common_1.Get)('subject/:subjectId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('subjectId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getExamsBySubject',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      exams_dto_1.UpdateExamDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'updateExam',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'deleteExam',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/statistics'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getExamStatistics',
  null,
);
__decorate(
  [
    (0, common_1.Post)('results'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, exams_dto_1.CreateResultDto]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'createResult',
  null,
);
__decorate(
  [
    (0, common_1.Get)('results/:resultId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('resultId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getResult',
  null,
);
__decorate(
  [
    (0, common_1.Get)('results/student/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getResultsByStudent',
  null,
);
__decorate(
  [
    (0, common_1.Get)('results/exam/:examId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('examId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'getResultsByExam',
  null,
);
__decorate(
  [
    (0, common_1.Put)('results/:resultId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('resultId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      exams_dto_1.UpdateResultDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'updateResult',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('results/:resultId'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('resultId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ExamsController.prototype,
  'deleteResult',
  null,
);
exports.ExamsController = ExamsController = __decorate(
  [
    (0, common_1.Controller)('exams'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [exams_service_1.ExamsService]),
  ],
  ExamsController,
);
//# sourceMappingURL=exams.controller.js.map
