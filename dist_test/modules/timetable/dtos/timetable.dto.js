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
exports.TimetableResponseDto =
  exports.SaveWeeklyScheduleDto =
  exports.WeeklySlotAssignmentDto =
  exports.BulkAddTimetableSlotsDto =
  exports.UpdateTimetableSlotDto =
  exports.AddTimetableSlotDto =
  exports.TimetableSlotDto =
  exports.UpdateTimetableDto =
  exports.CreateTimetableDto =
    void 0;
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
class CreateTimetableDto {}
exports.CreateTimetableDto = CreateTimetableDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateTimetableDto.prototype,
  'sectionId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateTimetableDto.prototype,
  'academicYear',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateTimetableDto.prototype,
  'semester',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateTimetableDto.prototype,
  'validFrom',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateTimetableDto.prototype,
  'validTo',
  void 0,
);
class UpdateTimetableDto {}
exports.UpdateTimetableDto = UpdateTimetableDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableDto.prototype,
  'validFrom',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableDto.prototype,
  'validTo',
  void 0,
);
class TimetableSlotDto {}
exports.TimetableSlotDto = TimetableSlotDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  TimetableSlotDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  TimetableSlotDto.prototype,
  'dayOfWeek',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  TimetableSlotDto.prototype,
  'startTime',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  TimetableSlotDto.prototype,
  'endTime',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  TimetableSlotDto.prototype,
  'room',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  TimetableSlotDto.prototype,
  'facultyMasterId',
  void 0,
);
class AddTimetableSlotDto extends TimetableSlotDto {}
exports.AddTimetableSlotDto = AddTimetableSlotDto;
class UpdateTimetableSlotDto {}
exports.UpdateTimetableSlotDto = UpdateTimetableSlotDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableSlotDto.prototype,
  'room',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableSlotDto.prototype,
  'facultyMasterId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableSlotDto.prototype,
  'startTime',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateTimetableSlotDto.prototype,
  'endTime',
  void 0,
);
class BulkAddTimetableSlotsDto {}
exports.BulkAddTimetableSlotsDto = BulkAddTimetableSlotsDto;
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => TimetableSlotDto),
    __metadata('design:type', Array),
  ],
  BulkAddTimetableSlotsDto.prototype,
  'slots',
  void 0,
);
class WeeklySlotAssignmentDto {}
exports.WeeklySlotAssignmentDto = WeeklySlotAssignmentDto;
__decorate(
  [
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(4),
    __metadata('design:type', Number),
  ],
  WeeklySlotAssignmentDto.prototype,
  'dayOfWeek',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5),
    __metadata('design:type', Number),
  ],
  WeeklySlotAssignmentDto.prototype,
  'lectureIndex',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  WeeklySlotAssignmentDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  WeeklySlotAssignmentDto.prototype,
  'room',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  WeeklySlotAssignmentDto.prototype,
  'facultyMasterId',
  void 0,
);
class SaveWeeklyScheduleDto {}
exports.SaveWeeklyScheduleDto = SaveWeeklyScheduleDto;
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => WeeklySlotAssignmentDto),
    __metadata('design:type', Array),
  ],
  SaveWeeklyScheduleDto.prototype,
  'slots',
  void 0,
);
class TimetableResponseDto {}
exports.TimetableResponseDto = TimetableResponseDto;
//# sourceMappingURL=timetable.dto.js.map
