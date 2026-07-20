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
Object.defineProperty(exports, '__esModule', { value: true });
exports.StudentsModule = void 0;
const common_1 = require('@nestjs/common');
const students_service_1 = require('@/modules/students/services/students.service');
const students_controller_1 = require('@/modules/students/controllers/students.controller');
const student_profile_service_1 = require('@/modules/students/services/student-profile.service');
const student_profile_controller_1 = require('@/modules/students/controllers/student-profile.controller');
const students_enhanced_service_1 = require('@/modules/students/services/students-enhanced.service');
const students_enhanced_controller_1 = require('@/modules/students/controllers/students-enhanced.controller');
const common_module_1 = require('@/common/common.module');
let StudentsModule = class StudentsModule {};
exports.StudentsModule = StudentsModule;
exports.StudentsModule = StudentsModule = __decorate(
  [
    (0, common_1.Module)({
      imports: [common_module_1.CommonModule],
      controllers: [
        students_controller_1.StudentsController,
        student_profile_controller_1.StudentProfileController,
        students_enhanced_controller_1.StudentsEnhancedController,
      ],
      providers: [
        students_service_1.StudentsService,
        student_profile_service_1.StudentProfileService,
        students_enhanced_service_1.StudentsEnhancedService,
      ],
      exports: [
        students_service_1.StudentsService,
        student_profile_service_1.StudentProfileService,
        students_enhanced_service_1.StudentsEnhancedService,
      ],
    }),
  ],
  StudentsModule,
);
//# sourceMappingURL=students.module.js.map
