import { NotificationType } from '@prisma/client';
export declare class CreateNotificationDto {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    metadata?: string;
}
export declare class BulkCreateNotificationsDto {
    userIds: string[];
    type: NotificationType;
    title: string;
    message: string;
    metadata?: string;
}
export declare class UpdateNotificationDto {
    isRead?: boolean;
}
export declare class NotificationResponseDto {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    isRead: boolean;
    readAt?: Date;
    createdAt: Date;
}
export declare class CreateMessageTemplateDto {
    key: string;
    channel: string;
    subject?: string;
    body: string;
}
