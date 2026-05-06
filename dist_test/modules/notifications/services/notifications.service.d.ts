import { Server } from 'socket.io';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/common/database/prisma.service';
import { CreateNotificationDto, BulkCreateNotificationsDto, CreateMessageTemplateDto } from '@/modules/notifications/dtos/notifications.dto';
export declare class NotificationsService {
    private prisma;
    private eventEmitter;
    private logger;
    private io;
    constructor(prisma: PrismaService, eventEmitter: EventEmitter2);
    setIO(io: Server): void;
    private emitToUser;
    private broadcastNotification;
    private inferActivityType;
    getCurrentUserNotificationFeed(userId: string, companyId: string, skip?: number, take?: number): Promise<{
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
    getUserNotifications(userId: string, companyId: string, skip?: number, take?: number): Promise<{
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
    getUserNotificationsCount(userId: string, companyId: string): Promise<number>;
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
    getUnreadCount(userId: string, companyId: string): Promise<number>;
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
    createMessageTemplate(companyId: string, dto: CreateMessageTemplateDto): Promise<any>;
    listMessageTemplates(companyId: string, key?: string, channel?: string): Promise<any>;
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
