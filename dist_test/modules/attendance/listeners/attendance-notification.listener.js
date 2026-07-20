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
var AttendanceNotificationListener_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.AttendanceNotificationListener = void 0;
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
const notifications_service_1 = require('@/modules/notifications/services/notifications.service');
let AttendanceNotificationListener =
  (AttendanceNotificationListener_1 = class AttendanceNotificationListener {
    constructor(notificationsService) {
      this.notificationsService = notificationsService;
      this.logger = new common_1.Logger(AttendanceNotificationListener_1.name);
    }
    async handleAttendanceMarked(payload) {
      this.logger.log(`Attendance marked event: ${payload.date}`);
      try {
        await this.notificationsService.createNotification(payload.companyId, {
          userId: payload.userId,
          type: 'ATTENDANCE',
          title: 'Attendance Marked',
          message: `Attendance marked for ${payload.count} students on ${payload.date}`,
          metadata: JSON.stringify({
            date: payload.date,
            count: payload.count,
            presentCount: payload.presentCount,
            absentCount: payload.absentCount,
          }),
        });
      } catch (error) {
        this.logger.error(
          'Error creating attendance marked notification:',
          error.message,
        );
      }
    }
    async handleLowAttendance(payload) {
      this.logger.log(`Low attendance alert for student: ${payload.studentId}`);
      try {
        await this.notificationsService.createNotification(payload.companyId, {
          userId: payload.userId,
          type: 'ATTENDANCE',
          title: 'Low Attendance Alert',
          message: `${payload.studentName} has ${payload.attendancePercentage}% attendance`,
          metadata: JSON.stringify({
            studentId: payload.studentId,
            attendancePercentage: payload.attendancePercentage,
            threshold: payload.threshold || 75,
          }),
        });
      } catch (error) {
        this.logger.error(
          'Error creating low attendance notification:',
          error.message,
        );
      }
    }
    async handleLeaveApproved(payload) {
      this.logger.log(`Leave approved for: ${payload.studentId}`);
      try {
        await this.notificationsService.createNotification(payload.companyId, {
          userId: payload.coordinatorId,
          type: 'ATTENDANCE',
          title: 'Student Leave Approved',
          message: `Leave approved for ${payload.studentName} from ${payload.startDate} to ${payload.endDate}`,
          metadata: JSON.stringify({
            studentId: payload.studentId,
            startDate: payload.startDate,
            endDate: payload.endDate,
          }),
        });
      } catch (error) {
        this.logger.error(
          'Error creating leave approved notification:',
          error.message,
        );
      }
    }
  });
exports.AttendanceNotificationListener = AttendanceNotificationListener;
__decorate(
  [
    (0, event_emitter_1.OnEvent)('attendance.marked'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceNotificationListener.prototype,
  'handleAttendanceMarked',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('attendance.low'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceNotificationListener.prototype,
  'handleLowAttendance',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('attendance.leave-approved'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceNotificationListener.prototype,
  'handleLeaveApproved',
  null,
);
exports.AttendanceNotificationListener =
  AttendanceNotificationListener =
  AttendanceNotificationListener_1 =
    __decorate(
      [
        (0, common_1.Injectable)(),
        __metadata('design:paramtypes', [
          notifications_service_1.NotificationsService,
        ]),
      ],
      AttendanceNotificationListener,
    );
//# sourceMappingURL=attendance-notification.listener.js.map
