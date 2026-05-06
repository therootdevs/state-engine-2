import { NotificationsService } from '@/modules/notifications/services/notifications.service';
export declare class PaymentNotificationListener {
    private notificationsService;
    private logger;
    constructor(notificationsService: NotificationsService);
    handlePaymentCreated(payload: any): Promise<void>;
    handlePaymentReceived(payload: any): Promise<void>;
    handlePaymentOverdue(payload: any): Promise<void>;
}
