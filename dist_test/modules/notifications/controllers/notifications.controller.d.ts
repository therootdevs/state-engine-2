import { NotificationsService } from '@/modules/notifications/services/notifications.service';
import { CreateNotificationDto, BulkCreateNotificationsDto, CreateMessageTemplateDto } from '@/modules/notifications/dtos/notifications.dto';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    getCurrentUserNotificationFeed(companyId: string, userId: string, skip?: number, take?: number): Promise<{
        unreadCount: number;
        recentActivity: {
            id: string;
            type: string;
            title: string;
            message: string;
            createdAt: Date;
            isRead: boolean;
        }[];
        notifications: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            type: import(".prisma/client").$Enums.NotificationType;
            message: string;
            metadata: string | null;
            title: string;
            isRead: boolean;
            readAt: Date | null;
        }[];
    }>;
    createMessageTemplate(companyId: string, dto: CreateMessageTemplateDto): Promise<any>;
    listMessageTemplates(companyId: string, key?: string, channel?: string): Promise<any>;
    createNotification(companyId: string, createNotificationDto: CreateNotificationDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        metadata: string | null;
        title: string;
        isRead: boolean;
        readAt: Date | null;
    }>;
    createBulkNotifications(companyId: string, bulkCreateDto: BulkCreateNotificationsDto): Promise<any[]>;
    getUserNotifications(userId: string, companyId: string, skip?: number, take?: number): Promise<{
        data: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            type: import(".prisma/client").$Enums.NotificationType;
            message: string;
            metadata: string | null;
            title: string;
            isRead: boolean;
            readAt: Date | null;
        }[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getUnreadNotifications(userId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        metadata: string | null;
        title: string;
        isRead: boolean;
        readAt: Date | null;
    }[]>;
    getUnreadCount(userId: string, companyId: string): Promise<{
        userId: string;
        unreadCount: number;
    }>;
    getNotification(notificationId: string, companyId: string): Promise<{
        user: {
            id: string;
            createdAt: Date;
            companyId: string;
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLogin: Date | null;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        metadata: string | null;
        title: string;
        isRead: boolean;
        readAt: Date | null;
    }>;
    markAsRead(notificationId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        metadata: string | null;
        title: string;
        isRead: boolean;
        readAt: Date | null;
    }>;
    markAllAsRead(userId: string, companyId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    deleteNotification(notificationId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        metadata: string | null;
        title: string;
        isRead: boolean;
        readAt: Date | null;
    }>;
    deleteAllNotifications(userId: string, companyId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
