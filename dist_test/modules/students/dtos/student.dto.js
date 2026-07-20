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
exports.StudentResponseDto =
  exports.LinkParentDto =
  exports.UpdateStudentDto =
  exports.CreateStudentDto =
    void 0;
const class_validator_1 = require('class-validator');
const ADMISSION_ROUTES = ['FIRST_YEAR', 'DSE'];
const STUDY_YEARS = ['FIRST', 'SECOND', 'THIRD', 'FINAL'];
const STUDENT_CATEGORIES = ['GENERAL', 'SC_ST', 'OBC'];
class CreateStudentDto {}
exports.CreateStudentDto = CreateStudentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'userId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'registrationNo',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'dateOfBirth',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'gender',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsIn)(STUDENT_CATEGORIES),
    __metadata('design:type', Object),
  ],
  CreateStudentDto.prototype,
  'category',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsIn)(ADMISSION_ROUTES),
    __metadata('design:type', Object),
  ],
  CreateStudentDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsIn)(STUDY_YEARS), __metadata('design:type', Object)],
  CreateStudentDto.prototype,
  'studyYear',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'studentClass',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateStudentDto.prototype,
  'rollNumber',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateStudentDto.prototype,
  'admissionDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateStudentDto.prototype,
  'initialFeePayment',
  void 0,
);
class UpdateStudentDto {}
exports.UpdateStudentDto = UpdateStudentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  UpdateStudentDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(ADMISSION_ROUTES),
    __metadata('design:type', Object),
  ],
  UpdateStudentDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(STUDY_YEARS),
    __metadata('design:type', Object),
  ],
  UpdateStudentDto.prototype,
  'studyYear',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateStudentDto.prototype,
  'studentClass',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  UpdateStudentDto.prototype,
  'rollNumber',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateStudentDto.prototype,
  'gender',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(STUDENT_CATEGORIES),
    __metadata('design:type', Object),
  ],
  UpdateStudentDto.prototype,
  'category',
  void 0,
);
class LinkParentDto {}
exports.LinkParentDto = LinkParentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  LinkParentDto.prototype,
  'parentId',
  void 0,
);
class StudentResponseDto {}
exports.StudentResponseDto = StudentResponseDto;
//# sourceMappingURL=student.dto.js.map
