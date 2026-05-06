import { NotificationsService } from '@/modules/notifications/services/notifications.service';
export declare class AttendanceNotificationListener {
    private notificationsService;
    private logger;
    constructor(notificationsService: NotificationsService);
    handleAttendanceMarked(payload: any): Promise<void>;
    handleLowAttendance(payload: any): Promise<void>;
    handleLeaveApproved(payload: any): Promise<void>;
}
