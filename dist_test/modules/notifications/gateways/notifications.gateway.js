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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const notifications_service_1 = require("../services/notifications.service");
let NotificationsGateway = class NotificationsGateway {
    constructor(notificationsService, jwtService) {
        this.notificationsService = notificationsService;
        this.jwtService = jwtService;
        this.logger = new common_1.Logger('NotificationsGateway');
        this.userSockets = new Map();
    }
    afterInit(server) {
        this.logger.log('WebSocket Gateway initialized');
        this.notificationsService.setIO(server);
    }
    handleConnection(client) {
        const token = client.handshake.auth.token;
        if (!token) {
            client.disconnect();
            return;
        }
        try {
            const decoded = this.jwtService.verify(token);
            const userId = decoded.sub;
            client.join(userId);
            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            const userSockets = this.userSockets.get(userId);
            if (userSockets) {
                userSockets.add(client.id);
            }
            client.broadcast.emit('user:online', { userId, timestamp: new Date() });
            this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
        }
        catch (error) {
            this.logger.error('Invalid token:', error.message);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        const token = client.handshake.auth.token;
        if (token) {
            try {
                const decoded = this.jwtService.verify(token);
                const userId = decoded.sub;
                const sockets = this.userSockets.get(userId);
                if (sockets) {
                    sockets.delete(client.id);
                    if (sockets.size === 0) {
                        this.userSockets.delete(userId);
                        client.broadcast.emit('user:offline', { userId, timestamp: new Date() });
                    }
                }
                this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
            }
            catch (error) {
                this.logger.error('Error during disconnect:', error.message);
            }
        }
    }
    handleSubscribe(client, data) {
        const token = client.handshake.auth.token;
        try {
            const decoded = this.jwtService.verify(token);
            if (decoded.sub === data.userId) {
                client.join(data.userId);
                client.emit('subscribe:success', { userId: data.userId });
            }
        }
        catch (error) {
            client.emit('subscribe:error', { error: 'Unauthorized' });
        }
    }
    handleUnsubscribe(client, data) {
        client.leave(data.userId);
        client.emit('unsubscribe:success', { userId: data.userId });
    }
    async handleMarkRead(client, data) {
        try {
            const token = client.handshake.auth.token;
            const decoded = this.jwtService.verify(token);
            await this.notificationsService.markAsRead(data.notificationId, data.companyId);
            client.emit('mark-read:success', { notificationId: data.notificationId });
        }
        catch (error) {
            client.emit('mark-read:error', { error: error.message });
        }
    }
    async handleMarkAllRead(client, data) {
        try {
            const token = client.handshake.auth.token;
            const decoded = this.jwtService.verify(token);
            if (decoded.sub === data.userId) {
                await this.notificationsService.markAllAsRead(data.userId, data.companyId);
                client.emit('mark-all-read:success');
            }
        }
        catch (error) {
            client.emit('mark-all-read:error', { error: error.message });
        }
    }
    async handleGetUnreadCount(client, data) {
        try {
            const token = client.handshake.auth.token;
            const decoded = this.jwtService.verify(token);
            if (decoded.sub === data.userId) {
                const count = await this.notificationsService.getUnreadCount(data.userId, data.companyId);
                client.emit('unread-count', { count });
            }
        }
        catch (error) {
            client.emit('error', { error: error.message });
        }
    }
    emitToUser(userId, event, data) {
        this.server.to(userId).emit(event, data);
    }
    emitToCompany(companyId, event, data) {
        this.server.to(companyId).emit(event, data);
    }
    broadcast(event, data) {
        this.server.emit(event, data);
    }
};
exports.NotificationsGateway = NotificationsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], NotificationsGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification:subscribe'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], NotificationsGateway.prototype, "handleSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification:unsubscribe'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], NotificationsGateway.prototype, "handleUnsubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification:mark-read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], NotificationsGateway.prototype, "handleMarkRead", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification:mark-all-read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], NotificationsGateway.prototype, "handleMarkAllRead", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('notification:get-unread-count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], NotificationsGateway.prototype, "handleGetUnreadCount", null);
exports.NotificationsGateway = NotificationsGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            credentials: true,
        },
        namespace: '/notifications',
    }),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService,
        jwt_1.JwtService])
], NotificationsGateway);
//# sourceMappingURL=notifications.gateway.js.map