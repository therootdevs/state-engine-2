"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(prisma, eventEmitter) {
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
        this.logger = new common_1.Logger(NotificationsService_1.name);
    }
    setIO(io) {
        this.io = io;
    }
    emitToUser(userId, event, data) {
        if (this.io) {
            this.io.to(userId).emit(event, data);
            this.logger.debug(`Emitted ${event} to user ${userId}`);
        }
    }
    broadcastNotification(notification) {
        if (this.io) {
            this.io.to(notification.userId).emit('notification', notification);
            this.io.to(notification.companyId).emit('notification:broadcast', notification);
        }
    }
    inferActivityType(notification) {
        const blob = `${notification.title || ''} ${notification.message || ''}`.toLowerCase();
        if (blob.includes('attendance'))
            return 'ATTENDANCE_MARKED';
        if (blob.includes('payment') || blob.includes('fee'))
            return 'PAYMENT_RECORDED';
        if (blob.includes('certificate'))
            return 'CERTIFICATE_UPDATE';
        return String(notification.type || 'GENERAL').toUpperCase();
    }
    async getCurrentUserNotificationFeed(userId, companyId, skip = 0, take = 10) {
        const [notifications, unreadCount] = await Promise.all([
            this.getUserNotifications(userId, companyId, skip, take),
            this.getUnreadCount(userId, companyId),
        ]);
        const recentActivity = notifications.slice(0, 5).map((item) => ({
            id: item.id,
            type: this.inferActivityType(item),
            title: item.title,
            message: item.message,
            createdAt: item.createdAt,
            isRead: item.isRead,
        }));
        return {
            unreadCount,
            recentActivity,
            notifications,
        };
    }
    async createNotification(companyId, createNotificationDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: createNotificationDto.userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        const notification = await this.prisma.notification.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                userId: createNotificationDto.userId,
                type: createNotificationDto.type,
                title: createNotificationDto.title,
                message: createNotificationDto.message,
                metadata: createNotificationDto.metadata,
            },
        });
        this.broadcastNotification(notification);
        this.eventEmitter.emit(`notification.${notification.type}`, notification);
        return notification;
    }
    async createBulkNotifications(companyId, bulkCreateDto) {
        const notifications = [];
        for (const userId of bulkCreateDto.userIds) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
            });
            if (user && user.companyId === companyId) {
                const notification = await this.prisma.notification.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        companyId,
                        userId,
                        type: bulkCreateDto.type,
                        title: bulkCreateDto.title,
                        message: bulkCreateDto.message,
                        metadata: bulkCreateDto.metadata,
                    },
                });
                notifications.push(notification);
                this.broadcastNotification(notification);
                this.eventEmitter.emit(`notification.${notification.type}`, notification);
            }
        }
        return notifications;
    }
    async getNotification(notificationId, companyId) {
        const notification = await this.prisma.notification.findUnique({
            where: { id: notificationId },
            include: {
                user: true,
            },
        });
        if (!notification || notification.companyId !== companyId) {
            throw new common_1.NotFoundException('Notification not found');
        }
        return notification;
    }
    async getUserNotifications(userId, companyId, skip = 0, take = 10) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.prisma.notification.findMany({
            where: { userId, companyId },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getUserNotificationsCount(userId, companyId) {
        return this.prisma.notification.count({
            where: { userId, companyId },
        });
    }
    async getUnreadNotifications(userId, companyId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.prisma.notification.findMany({
            where: { userId, companyId, isRead: false },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getUnreadCount(userId, companyId) {
        return this.prisma.notification.count({
            where: { userId, companyId, isRead: false },
        });
    }
    async markAsRead(notificationId, companyId) {
        const notification = await this.getNotification(notificationId, companyId);
        const updated = await this.prisma.notification.update({
            where: { id: notificationId },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
        this.emitToUser(notification.userId, 'notification:marked-read', { notificationId });
        return updated;
    }
    async markAllAsRead(userId, companyId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        const result = await this.prisma.notification.updateMany({
            where: { userId, companyId, isRead: false },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
        this.emitToUser(userId, 'notification:all-marked-read', { count: result.count });
        return result;
    }
    async createMessageTemplate(companyId, dto) {
        const lastVersion = await this.prisma.messageTemplate.findFirst({
            where: {
                companyId,
                key: dto.key,
                channel: dto.channel,
            },
            orderBy: { version: 'desc' },
        });
        return this.prisma.messageTemplate.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                key: dto.key,
                channel: dto.channel,
                subject: dto.subject,
                body: dto.body,
                version: (lastVersion?.version || 0) + 1,
                isActive: true,
            },
        });
    }
    async listMessageTemplates(companyId, key, channel) {
        return this.prisma.messageTemplate.findMany({
            where: {
                companyId,
                key: key || undefined,
                channel: channel || undefined,
            },
            orderBy: [{ key: 'asc' }, { channel: 'asc' }, { version: 'desc' }],
        });
    }
    async deleteNotification(notificationId, companyId) {
        await this.getNotification(notificationId, companyId);
        return this.prisma.notification.delete({
            where: { id: notificationId },
        });
    }
    async deleteAllNotifications(userId, companyId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.prisma.notification.deleteMany({
            where: { userId, companyId },
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map