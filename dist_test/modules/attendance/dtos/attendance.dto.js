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
exports.ReviewAttendanceCorrectionRequestDto =
  exports.CreateAttendanceCorrectionRequestDto =
  exports.CreateAttendancePolicyDto =
  exports.AttendanceResponseDto =
  exports.GetAttendanceReportDto =
  exports.MarkBulkAttendanceDto =
  exports.MarkAttendanceDto =
  exports.CreateAttendanceSessionDto =
    void 0;
const class_validator_1 = require('class-validator');
const client_1 = require('@prisma/client');
class CreateAttendanceSessionDto {}
exports.CreateAttendanceSessionDto = CreateAttendanceSessionDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAttendanceSessionDto.prototype,
  'sectionId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAttendanceSessionDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateAttendanceSessionDto.prototype,
  'sessionDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAttendanceSessionDto.prototype,
  'sessionType',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateAttendanceSessionDto.prototype,
  'totalStudents',
  void 0,
);
class MarkAttendanceDto {}
exports.MarkAttendanceDto = MarkAttendanceDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  MarkAttendanceDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsEnum)(client_1.AttendanceStatus),
    __metadata('design:type', String),
  ],
  MarkAttendanceDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  MarkAttendanceDto.prototype,
  'remark',
  void 0,
);
class MarkBulkAttendanceDto {}
exports.MarkBulkAttendanceDto = MarkBulkAttendanceDto;
__decorate(
  [(0, class_validator_1.IsArray)(), __metadata('design:type', Array)],
  MarkBulkAttendanceDto.prototype,
  'records',
  void 0,
);
class GetAttendanceReportDto {}
exports.GetAttendanceReportDto = GetAttendanceReportDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  GetAttendanceReportDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  GetAttendanceReportDto.prototype,
  'fromDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  GetAttendanceReportDto.prototype,
  'toDate',
  void 0,
);
class AttendanceResponseDto {}
exports.AttendanceResponseDto = AttendanceResponseDto;
class CreateAttendancePolicyDto {}
exports.CreateAttendancePolicyDto = CreateAttendancePolicyDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAttendancePolicyDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateAttendancePolicyDto.prototype,
  'minPercentage',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateAttendancePolicyDto.prototype,
  'lateThresholdMinutes',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateAttendancePolicyDto.prototype,
  'gracePerMonth',
  void 0,
);
class CreateAttendanceCorrectionRequestDto {}
exports.CreateAttendanceCorrectionRequestDto =
  CreateAttendanceCorrectionRequestDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateAttendanceCorrectionRequestDto.prototype,
  'attendanceRecordId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateAttendanceCorrectionRequestDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsEnum)(client_1.AttendanceStatus),
    __metadata('design:type', String),
  ],
  CreateAttendanceCorrectionRequestDto.prototype,
  'requestedStatus',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAttendanceCorrectionRequestDto.prototype,
  'reason',
  void 0,
);
class ReviewAttendanceCorrectionRequestDto {}
exports.ReviewAttendanceCorrectionRequestDto =
  ReviewAttendanceCorrectionRequestDto;
__decorate(
  [
    (0, class_validator_1.IsIn)(['APPROVED', 'REJECTED']),
    __metadata('design:type', String),
  ],
  ReviewAttendanceCorrectionRequestDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ReviewAttendanceCorrectionRequestDto.prototype,
  'reviewRemark',
  void 0,
);
//# sourceMappingURL=attendance.dto.js.map
