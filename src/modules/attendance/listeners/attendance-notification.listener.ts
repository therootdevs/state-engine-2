import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '@/modules/notifications/services/notifications.service';

@Injectable()
export class AttendanceNotificationListener {
  private logger = new Logger(AttendanceNotificationListener.name);

  constructor(private notificationsService: NotificationsService) {}

  @OnEvent('attendance.marked')
  async handleAttendanceMarked(payload: any) {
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
        (error as Error).message,
      );
    }
  }

  @OnEvent('attendance.low')
  async handleLowAttendance(payload: any) {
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
        (error as Error).message,
      );
    }
  }

  @OnEvent('attendance.leave-approved')
  async handleLeaveApproved(payload: any) {
    this.logger.log(`Leave approved for: ${payload.studentId}`);

    try {
      // Notify class coordinator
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
        (error as Error).message,
      );
    }
  }
}
