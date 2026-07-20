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
exports.AttendanceModule = void 0;
const common_1 = require('@nestjs/common');
const attendance_service_1 = require('@/modules/attendance/services/attendance.service');
const attendance_controller_1 = require('@/modules/attendance/controllers/attendance.controller');
const attendance_marking_service_1 = require('@/modules/attendance/services/attendance-marking.service');
const attendance_marking_controller_1 = require('@/modules/attendance/controllers/attendance-marking.controller');
const attendance_heatmap_service_1 = require('@/modules/attendance/services/attendance-heatmap.service');
const attendance_heatmap_controller_1 = require('@/modules/attendance/controllers/attendance-heatmap.controller');
const common_module_1 = require('@/common/common.module');
let AttendanceModule = class AttendanceModule {};
exports.AttendanceModule = AttendanceModule;
exports.AttendanceModule = AttendanceModule = __decorate(
  [
    (0, common_1.Module)({
      imports: [common_module_1.CommonModule],
      controllers: [
        attendance_controller_1.AttendanceController,
        attendance_marking_controller_1.AttendanceMarkingController,
        attendance_heatmap_controller_1.AttendanceHeatmapController,
      ],
      providers: [
        attendance_service_1.AttendanceService,
        attendance_marking_service_1.AttendanceMarkingService,
        attendance_heatmap_service_1.AttendanceHeatmapService,
      ],
      exports: [
        attendance_service_1.AttendanceService,
        attendance_marking_service_1.AttendanceMarkingService,
        attendance_heatmap_service_1.AttendanceHeatmapService,
      ],
    }),
  ],
  AttendanceModule,
);
//# sourceMappingURL=attendance.module.js.map
