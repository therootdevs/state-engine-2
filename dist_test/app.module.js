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
exports.AppModule = void 0;
const common_1 = require('@nestjs/common');
const config_1 = require('@nestjs/config');
const event_emitter_1 = require('@nestjs/event-emitter');
const schedule_1 = require('@nestjs/schedule');
const app_controller_1 = require('@/app.controller');
const app_service_1 = require('@/app.service');
const common_module_1 = require('@/common/common.module');
const auth_module_1 = require('@/modules/auth/auth.module');
const users_module_1 = require('@/modules/users/users.module');
const students_module_1 = require('@/modules/students/students.module');
const academics_module_1 = require('@/modules/academics/academics.module');
const timetable_module_1 = require('@/modules/timetable/timetable.module');
const attendance_module_1 = require('@/modules/attendance/attendance.module');
const finance_module_1 = require('@/modules/finance/finance.module');
const exams_module_1 = require('@/modules/exams/exams.module');
const notifications_module_1 = require('@/modules/notifications/notifications.module');
const admissions_module_1 = require('@/modules/admissions/admissions.module');
const employees_module_1 = require('@/modules/employees/employees.module');
const campus_module_1 = require('@/modules/campus/campus.module');
const socket_gateway_1 = require('@/gateways/socket.gateway');
const workflow_engine_1 = require('@/workflows/workflow.engine');
let AppModule = class AppModule {};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate(
  [
    (0, common_1.Module)({
      imports: [
        config_1.ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env',
        }),
        event_emitter_1.EventEmitterModule.forRoot({
          wildcard: false,
          delimiter: '.',
          newListener: false,
          removeListener: false,
          maxListeners: 10,
          verboseMemoryLeak: false,
          ignoreErrors: false,
        }),
        schedule_1.ScheduleModule.forRoot(),
        common_module_1.CommonModule,
        auth_module_1.AuthModule,
        users_module_1.UsersModule,
        students_module_1.StudentsModule,
        academics_module_1.AcademicsModule,
        timetable_module_1.TimetableModule,
        attendance_module_1.AttendanceModule,
        finance_module_1.FinanceModule,
        exams_module_1.ExamsModule,
        notifications_module_1.NotificationsModule,
        admissions_module_1.AdmissionsModule,
        employees_module_1.EmployeesModule,
        campus_module_1.CampusModule,
      ],
      controllers: [app_controller_1.AppController],
      providers: [
        app_service_1.AppService,
        socket_gateway_1.RealtimeGateway,
        workflow_engine_1.WorkflowEngine,
      ],
    }),
  ],
  AppModule,
);
//# sourceMappingURL=app.module.js.map
