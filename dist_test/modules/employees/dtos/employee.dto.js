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
exports.UpdateEmployeeStatusDto =
  exports.UpdateEmployeeDto =
  exports.CreateEmployeeDto =
    void 0;
const class_validator_1 = require('class-validator');
const EMPLOYEE_ROLES = ['ADMIN', 'HOD', 'FACULTY'];
class CreateEmployeeDto {}
exports.CreateEmployeeDto = CreateEmployeeDto;
__decorate(
  [
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'firstName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'lastName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'password',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateEmployeeDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateEmployeeDto.prototype,
  'designation',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'joiningDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)([
      'FULL_TIME',
      'PART_TIME',
      'CONTRACT',
      'VISITING',
    ]),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'employmentType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata('design:type', String),
  ],
  CreateEmployeeDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(EMPLOYEE_ROLES),
    __metadata('design:type', Object),
  ],
  CreateEmployeeDto.prototype,
  'role',
  void 0,
);
class UpdateEmployeeDto {}
exports.UpdateEmployeeDto = UpdateEmployeeDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'firstName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'lastName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'designation',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'joiningDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)([
      'FULL_TIME',
      'PART_TIME',
      'CONTRACT',
      'VISITING',
    ]),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'employmentType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata('design:type', String),
  ],
  UpdateEmployeeDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateEmployeeDto.prototype,
  'isActive',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(EMPLOYEE_ROLES),
    __metadata('design:type', Object),
  ],
  UpdateEmployeeDto.prototype,
  'role',
  void 0,
);
class UpdateEmployeeStatusDto {}
exports.UpdateEmployeeStatusDto = UpdateEmployeeStatusDto;
__decorate(
  [(0, class_validator_1.IsBoolean)(), __metadata('design:type', Boolean)],
  UpdateEmployeeStatusDto.prototype,
  'isActive',
  void 0,
);
//# sourceMappingURL=employee.dto.js.map
