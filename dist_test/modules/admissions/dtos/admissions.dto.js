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
Object.defineProperty(exports, '__esModule', { value: true });
exports.UpsertParentCommunicationPreferenceDto =
  exports.UpsertStudentComplianceDto =
  exports.ConvertAdmissionToStudentDto =
  exports.VerifyAdmissionDocumentDto =
  exports.CreateAdmissionDocumentDto =
  exports.UpdateAdmissionStatusDto =
  exports.CreateAdmissionApplicationDto =
  exports.ParentResponseDto =
  exports.UpdateParentDto =
  exports.CreateParentDto =
    void 0;
const class_validator_1 = require('class-validator');
class CreateParentDto {}
exports.CreateParentDto = CreateParentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateParentDto.prototype,
  'userId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateParentDto.prototype,
  'relation',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateParentDto.prototype,
  'occupation',
  void 0,
);
class UpdateParentDto {}
exports.UpdateParentDto = UpdateParentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateParentDto.prototype,
  'relation',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateParentDto.prototype,
  'occupation',
  void 0,
);
class ParentResponseDto {}
exports.ParentResponseDto = ParentResponseDto;
class CreateAdmissionApplicationDto {}
exports.CreateAdmissionApplicationDto = CreateAdmissionApplicationDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAdmissionApplicationDto.prototype,
  'applicantName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'applicantEmail',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'applicantPhone',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'intendedBranchId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'intendedDepartmentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST', 'SECOND', 'THIRD', 'FINAL']),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'studyYear',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST_YEAR', 'DSE']),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionApplicationDto.prototype,
  'remarks',
  void 0,
);
class UpdateAdmissionStatusDto {}
exports.UpdateAdmissionStatusDto = UpdateAdmissionStatusDto;
__decorate(
  [
    (0, class_validator_1.IsIn)([
      'ENQUIRY',
      'APPLICATION_SUBMITTED',
      'DOCUMENTS_PENDING',
      'UNDER_REVIEW',
      'OFFERED',
      'ADMITTED',
      'REJECTED',
    ]),
    __metadata('design:type', String),
  ],
  UpdateAdmissionStatusDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateAdmissionStatusDto.prototype,
  'remarks',
  void 0,
);
class CreateAdmissionDocumentDto {}
exports.CreateAdmissionDocumentDto = CreateAdmissionDocumentDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAdmissionDocumentDto.prototype,
  'documentType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateAdmissionDocumentDto.prototype,
  'documentUrl',
  void 0,
);
class VerifyAdmissionDocumentDto {}
exports.VerifyAdmissionDocumentDto = VerifyAdmissionDocumentDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['PENDING', 'VERIFIED', 'REJECTED']),
    __metadata('design:type', String),
  ],
  VerifyAdmissionDocumentDto.prototype,
  'verificationStatus',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  VerifyAdmissionDocumentDto.prototype,
  'verificationRemark',
  void 0,
);
class ConvertAdmissionToStudentDto {}
exports.ConvertAdmissionToStudentDto = ConvertAdmissionToStudentDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'registrationNo',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'dateOfBirth',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'gender',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'studentClass',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata('design:type', Number),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'rollNumber',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'admissionDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['GENERAL', 'SC_ST', 'OBC']),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'category',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST', 'SECOND', 'THIRD', 'FINAL']),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'studyYear',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST_YEAR', 'DSE']),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'firstName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'lastName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ConvertAdmissionToStudentDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  ConvertAdmissionToStudentDto.prototype,
  'password',
  void 0,
);
class UpsertStudentComplianceDto {}
exports.UpsertStudentComplianceDto = UpsertStudentComplianceDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'profileComplete',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'idProofSubmitted',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'addressProofSubmitted',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'previousMarksheetSubmitted',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'medicalRecordSubmitted',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertStudentComplianceDto.prototype,
  'consentFormSubmitted',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpsertStudentComplianceDto.prototype,
  'notes',
  void 0,
);
class UpsertParentCommunicationPreferenceDto {}
exports.UpsertParentCommunicationPreferenceDto =
  UpsertParentCommunicationPreferenceDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertParentCommunicationPreferenceDto.prototype,
  'emailEnabled',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertParentCommunicationPreferenceDto.prototype,
  'smsEnabled',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpsertParentCommunicationPreferenceDto.prototype,
  'pushEnabled',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpsertParentCommunicationPreferenceDto.prototype,
  'doNotDisturbStart',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpsertParentCommunicationPreferenceDto.prototype,
  'doNotDisturbEnd',
  void 0,
);
//# sourceMappingURL=admissions.dto.js.map
