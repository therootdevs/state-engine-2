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
exports.ExamResponseDto =
  exports.UpdateGradingSchemeDto =
  exports.CreateGradingSchemeDto =
  exports.GradingBandDto =
  exports.UpdateResultDto =
  exports.CreateResultDto =
  exports.UpdateExamDto =
  exports.CreateExamDto =
    void 0;
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const client_1 = require('@prisma/client');
class CreateExamDto {}
exports.CreateExamDto = CreateExamDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateExamDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateExamDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateExamDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateExamDto.prototype,
  'gradingSchemeId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsEnum)(client_1.ExamType),
    __metadata('design:type', String),
  ],
  CreateExamDto.prototype,
  'type',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  CreateExamDto.prototype,
  'totalMarks',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  CreateExamDto.prototype,
  'passingMarks',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateExamDto.prototype,
  'examDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  CreateExamDto.prototype,
  'duration',
  void 0,
);
class UpdateExamDto {}
exports.UpdateExamDto = UpdateExamDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateExamDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  UpdateExamDto.prototype,
  'passingMarks',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateExamDto.prototype,
  'examDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  UpdateExamDto.prototype,
  'gradingSchemeId',
  void 0,
);
class CreateResultDto {}
exports.CreateResultDto = CreateResultDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateResultDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateResultDto.prototype,
  'examId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  CreateResultDto.prototype,
  'marksObtained',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateResultDto.prototype,
  'grade',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateResultDto.prototype,
  'remarks',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateResultDto.prototype,
  'gradingSchemeId',
  void 0,
);
class UpdateResultDto {}
exports.UpdateResultDto = UpdateResultDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  UpdateResultDto.prototype,
  'marksObtained',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateResultDto.prototype,
  'grade',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateResultDto.prototype,
  'remarks',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  UpdateResultDto.prototype,
  'gradingSchemeId',
  void 0,
);
class GradingBandDto {}
exports.GradingBandDto = GradingBandDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  GradingBandDto.prototype,
  'grade',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata('design:type', Number),
  ],
  GradingBandDto.prototype,
  'minPercentage',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata('design:type', Number),
  ],
  GradingBandDto.prototype,
  'maxPercentage',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata('design:type', Number),
  ],
  GradingBandDto.prototype,
  'gradePoint',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  GradingBandDto.prototype,
  'isPassing',
  void 0,
);
class CreateGradingSchemeDto {}
exports.CreateGradingSchemeDto = CreateGradingSchemeDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateGradingSchemeDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateGradingSchemeDto.prototype,
  'isActive',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => GradingBandDto),
    __metadata('design:type', Array),
  ],
  CreateGradingSchemeDto.prototype,
  'grades',
  void 0,
);
class UpdateGradingSchemeDto {}
exports.UpdateGradingSchemeDto = UpdateGradingSchemeDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateGradingSchemeDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateGradingSchemeDto.prototype,
  'isActive',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => GradingBandDto),
    __metadata('design:type', Array),
  ],
  UpdateGradingSchemeDto.prototype,
  'grades',
  void 0,
);
class ExamResponseDto {}
exports.ExamResponseDto = ExamResponseDto;
//# sourceMappingURL=exams.dto.js.map
