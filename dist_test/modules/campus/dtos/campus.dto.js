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
exports.ReviewLeaveRequestDto =
  exports.CreateLeaveRequestDto =
  exports.CreateIdCardTemplateDto =
  exports.ReviewCertificateRequestDto =
  exports.VerifyCertificateOtpDto =
  exports.CreateCertificateRequestDto =
  exports.CreateHostelAllocationDto =
  exports.CreateHostelRoomDto =
  exports.CreateHostelBlockDto =
  exports.ApplyTnpJobDto =
  exports.CreateTnpJobDto =
  exports.CreateMentorAssignmentDto =
  exports.AddInventoryLogDto =
  exports.CreateInventoryItemDto =
  exports.CreateLmsMaterialDto =
  exports.SubmitFeedbackDto =
  exports.AddFeedbackQuestionDto =
  exports.CreateFeedbackFormDto =
    void 0;
const class_validator_1 = require('class-validator');
class CreateFeedbackFormDto {}
exports.CreateFeedbackFormDto = CreateFeedbackFormDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeedbackFormDto.prototype,
  'title',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeedbackFormDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['COURSE', 'FACULTY', 'INSTITUTION']),
    __metadata('design:type', String),
  ],
  CreateFeedbackFormDto.prototype,
  'feedbackType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateFeedbackFormDto.prototype,
  'isAnonymous',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFeedbackFormDto.prototype,
  'targetDepartmentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFeedbackFormDto.prototype,
  'targetSectionId',
  void 0,
);
class AddFeedbackQuestionDto {}
exports.AddFeedbackQuestionDto = AddFeedbackQuestionDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  AddFeedbackQuestionDto.prototype,
  'questionText',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  AddFeedbackQuestionDto.prototype,
  'questionType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  AddFeedbackQuestionDto.prototype,
  'isRequired',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsOptional)(), __metadata('design:type', Object)],
  AddFeedbackQuestionDto.prototype,
  'options',
  void 0,
);
class SubmitFeedbackDto {}
exports.SubmitFeedbackDto = SubmitFeedbackDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  SubmitFeedbackDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsOptional)(), __metadata('design:type', Object)],
  SubmitFeedbackDto.prototype,
  'answers',
  void 0,
);
class CreateLmsMaterialDto {}
exports.CreateLmsMaterialDto = CreateLmsMaterialDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateLmsMaterialDto.prototype,
  'title',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['NOTE', 'HANDBOOK', 'ASSIGNMENT', 'OTHER']),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'materialType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'subjectCode',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'subjectName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'facultyEmployeeId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateLmsMaterialDto.prototype,
  'fileUrl',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateLmsMaterialDto.prototype,
  'fileName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateLmsMaterialDto.prototype,
  'fileMimeType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateLmsMaterialDto.prototype,
  'fileSizeBytes',
  void 0,
);
class CreateInventoryItemDto {}
exports.CreateInventoryItemDto = CreateInventoryItemDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateInventoryItemDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateInventoryItemDto.prototype,
  'sku',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateInventoryItemDto.prototype,
  'category',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateInventoryItemDto.prototype,
  'unit',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  CreateInventoryItemDto.prototype,
  'quantityOnHand',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  CreateInventoryItemDto.prototype,
  'minimumQuantity',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateInventoryItemDto.prototype,
  'location',
  void 0,
);
class AddInventoryLogDto {}
exports.AddInventoryLogDto = AddInventoryLogDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['IN', 'OUT', 'ADJUSTMENT']),
    __metadata('design:type', String),
  ],
  AddInventoryLogDto.prototype,
  'transactionType',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  AddInventoryLogDto.prototype,
  'quantity',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  AddInventoryLogDto.prototype,
  'reason',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  AddInventoryLogDto.prototype,
  'referenceNo',
  void 0,
);
class CreateMentorAssignmentDto {}
exports.CreateMentorAssignmentDto = CreateMentorAssignmentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateMentorAssignmentDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateMentorAssignmentDto.prototype,
  'mentorEmployeeId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateMentorAssignmentDto.prototype,
  'notes',
  void 0,
);
class CreateTnpJobDto {}
exports.CreateTnpJobDto = CreateTnpJobDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateTnpJobDto.prototype,
  'title',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateTnpJobDto.prototype,
  'companyName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateTnpJobDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateTnpJobDto.prototype,
  'eligibility',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateTnpJobDto.prototype,
  'location',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  CreateTnpJobDto.prototype,
  'packageLpa',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  CreateTnpJobDto.prototype,
  'applyDeadline',
  void 0,
);
class ApplyTnpJobDto {}
exports.ApplyTnpJobDto = ApplyTnpJobDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  ApplyTnpJobDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ApplyTnpJobDto.prototype,
  'resumeUrl',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ApplyTnpJobDto.prototype,
  'remarks',
  void 0,
);
class CreateHostelBlockDto {}
exports.CreateHostelBlockDto = CreateHostelBlockDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateHostelBlockDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateHostelBlockDto.prototype,
  'genderType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateHostelBlockDto.prototype,
  'totalRooms',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateHostelBlockDto.prototype,
  'wardenName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateHostelBlockDto.prototype,
  'wardenContact',
  void 0,
);
class CreateHostelRoomDto {}
exports.CreateHostelRoomDto = CreateHostelRoomDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateHostelRoomDto.prototype,
  'blockId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateHostelRoomDto.prototype,
  'roomNumber',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata('design:type', Number),
  ],
  CreateHostelRoomDto.prototype,
  'capacity',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateHostelRoomDto.prototype,
  'roomType',
  void 0,
);
class CreateHostelAllocationDto {}
exports.CreateHostelAllocationDto = CreateHostelAllocationDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateHostelAllocationDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateHostelAllocationDto.prototype,
  'roomId',
  void 0,
);
class CreateCertificateRequestDto {}
exports.CreateCertificateRequestDto = CreateCertificateRequestDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateCertificateRequestDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['BONAFIDE']),
    __metadata('design:type', String),
  ],
  CreateCertificateRequestDto.prototype,
  'certificateType',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateCertificateRequestDto.prototype,
  'purpose',
  void 0,
);
class VerifyCertificateOtpDto {}
exports.VerifyCertificateOtpDto = VerifyCertificateOtpDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  VerifyCertificateOtpDto.prototype,
  'otpCode',
  void 0,
);
class ReviewCertificateRequestDto {}
exports.ReviewCertificateRequestDto = ReviewCertificateRequestDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['APPROVED', 'REJECTED']),
    __metadata('design:type', String),
  ],
  ReviewCertificateRequestDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ReviewCertificateRequestDto.prototype,
  'reviewRemark',
  void 0,
);
class CreateIdCardTemplateDto {}
exports.CreateIdCardTemplateDto = CreateIdCardTemplateDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateIdCardTemplateDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateIdCardTemplateDto.prototype,
  'headerTitle',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateIdCardTemplateDto.prototype,
  'logoUrl',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateIdCardTemplateDto.prototype,
  'primaryColor',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateIdCardTemplateDto.prototype,
  'secondaryColor',
  void 0,
);
class CreateLeaveRequestDto {}
exports.CreateLeaveRequestDto = CreateLeaveRequestDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['STUDENT', 'FACULTY']),
    __metadata('design:type', String),
  ],
  CreateLeaveRequestDto.prototype,
  'requesterRole',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateLeaveRequestDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateLeaveRequestDto.prototype,
  'endDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateLeaveRequestDto.prototype,
  'reason',
  void 0,
);
class ReviewLeaveRequestDto {}
exports.ReviewLeaveRequestDto = ReviewLeaveRequestDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['APPROVED', 'REJECTED']),
    __metadata('design:type', String),
  ],
  ReviewLeaveRequestDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ReviewLeaveRequestDto.prototype,
  'reviewRemark',
  void 0,
);
//# sourceMappingURL=campus.dto.js.map
