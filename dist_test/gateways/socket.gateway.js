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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RealtimeGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const app_events_1 = require("../events/app.events");
let RealtimeGateway = RealtimeGateway_1 = class RealtimeGateway {
    constructor() {
        this.logger = new common_1.Logger(RealtimeGateway_1.name);
        this.userConnections = new Map();
    }
    afterInit(server) {
        this.logger.log('✅ WebSocket Gateway initialized');
        this.logger.log(`📡 Real-time communication ready on WebSocket`);
    }
    handleConnection(client, ...args) {
        this.logger.log(`🔗 Client connected: ${client.id}`);
        this.logger.debug(`Total connections: ${this.server.engine.clientsCount}`);
        client.emit('connected', {
            message: 'Successfully connected to real-time server',
            socketId: client.id,
            timestamp: new Date(),
        });
    }
    handleDisconnect(client) {
        this.userConnections.forEach((sockets) => {
            sockets.delete(client.id);
        });
        this.logger.log(`🔌 Client disconnected: ${client.id}`);
        this.logger.debug(`Remaining connections: ${this.server.engine.clientsCount}`);
    }
    handleRegisterUser(client, data) {
        const { userId, role, departments = [] } = data;
        if (!this.userConnections.has(userId)) {
            this.userConnections.set(userId, new Set());
        }
        const userSockets = this.userConnections.get(userId);
        if (userSockets) {
            userSockets.add(client.id);
        }
        client.join(`user:${userId}`);
        client.join(`role:${role}`);
        if (departments.length > 0) {
            departments.forEach(dept => client.join(`dept:${dept}`));
        }
        this.logger.log(`✅ User registered: ${userId} (${role}) - Rooms: user:${userId}, role:${role}`);
        client.emit('registered', {
            message: 'Successfully registered for updates',
            userId,
            role,
            timestamp: new Date(),
        });
    }
    handleUnregisterUser(client, data) {
        const { userId } = data;
        const sockets = this.userConnections.get(userId);
        if (sockets) {
            sockets.delete(client.id);
            if (sockets.size === 0) {
                this.userConnections.delete(userId);
            }
        }
        client.disconnect();
        this.logger.log(`👋 User unregistered: ${userId}`);
    }
    handlePing(client) {
        client.emit('pong', { timestamp: new Date() });
    }
    handleSubscribeEntity(client, data) {
        const { entityType, entityId } = data;
        const room = `${entityType}:${entityId}`;
        client.join(room);
        this.logger.debug(`📌 Client ${client.id} subscribed to ${room}`);
        client.emit('subscribed', { entityType, entityId, room, timestamp: new Date() });
    }
    handleUnsubscribeEntity(client, data) {
        const { entityType, entityId } = data;
        const room = `${entityType}:${entityId}`;
        client.leave(room);
        this.logger.debug(`🔌 Client ${client.id} unsubscribed from ${room}`);
    }
    handleStudentEnrolled(event) {
        this.logger.debug(`📣 Broadcasting student enrollment: ${event.studentId} → ${event.sectionId}`);
        this.server.to(`role:ADMIN`).emit('student:enrolled', {
            ...event,
            type: 'student:enrolled',
            timestamp: event.timestamp,
        });
        this.server.to(`role:HOD`).emit('student:enrolled', {
            ...event,
            type: 'student:enrolled',
            timestamp: event.timestamp,
        });
        this.server.to(`user:${event.studentId}`).emit('enrollment-confirmed', {
            sectionId: event.sectionId,
            enrollmentId: event.enrollmentId,
            timestamp: event.timestamp,
        });
        this.broadcastMetricsUpdate('STUDENTS');
    }
    handleStudentUpdated(event) {
        this.logger.debug(`📣 Broadcasting student update: ${event.studentId}`);
        this.server.to(`student:${event.studentId}`).emit('student:updated', {
            ...event,
            type: 'student:updated',
        });
        this.server.to(`role:ADMIN`).emit('student:updated', {
            ...event,
            type: 'student:updated',
        });
    }
    handleAttendanceRecorded(event) {
        this.logger.debug(`📣 Recording attendance: ${event.studentId} - ${event.status}`);
        this.server.to(`attendance-session:${event.sessionId}`).emit('attendance:recorded', {
            ...event,
            type: 'attendance:recorded',
        });
        this.server.to(`user:${event.studentId}`).emit('attendance-marked', {
            sessionId: event.sessionId,
            status: event.status,
            timestamp: event.timestamp,
        });
        this.broadcastMetricsUpdate('ATTENDANCE');
    }
    handlePaymentReceived(event) {
        this.logger.debug(`📣 Payment received: ${event.studentId} - ₹${event.amount}`);
        this.server.to(`role:ADMIN`).emit('finance:payment-received', {
            ...event,
            type: 'finance:payment-received',
        });
        this.server.to(`user:${event.studentId}`).emit('payment-confirmed', {
            paymentId: event.paymentId,
            amount: event.amount,
            balanceAfter: event.balanceAfter,
            timestamp: event.timestamp,
        });
        this.broadcastMetricsUpdate('REVENUE');
    }
    handleBalanceUpdated(event) {
        this.logger.debug(`📣 Balance updated: ${event.studentId} - ₹${event.newBalance}`);
        this.server.to(`user:${event.studentId}`).emit('balance:updated', {
            ...event,
            type: 'finance:balance-updated',
        });
        this.server.to(`role:FINANCE_OFFICER`).emit('finance:balance-updated', {
            ...event,
            type: 'finance:balance-updated',
        });
    }
    handleWorkflowStateChanged(event) {
        this.logger.debug(`📣 Workflow state changed: ${event.workflowType} - ${event.previousState} → ${event.newState}`);
        this.server.to(`workflow:${event.workflowId}`).emit('workflow:state-changed', {
            ...event,
            type: 'workflow:state-changed',
        });
        this.server.to(`role:ADMIN`).emit('workflow:state-changed', {
            ...event,
            type: 'workflow:state-changed',
        });
    }
    handleWorkflowCompleted(event) {
        this.logger.debug(`✅ Workflow completed: ${event.workflowType} - Result: ${event.result}`);
        this.server.to(`user:${event.completedBy}`).emit('workflow:completed', {
            ...event,
            type: 'workflow:completed',
        });
        this.server.to(`role:ADMIN`).emit('workflow:completed', {
            ...event,
            type: 'workflow:completed',
        });
        if (event.result === 'REJECTED') {
            this.broadcastAlert({
                alertType: 'WORKFLOW_PENDING',
                severity: 'WARNING',
                message: `${event.workflowType} workflow was rejected`,
            });
        }
    }
    handleExamScheduled(event) {
        this.logger.debug(`📣 Exam scheduled: ${event.subject} on ${event.scheduledDate}`);
        this.server.emit('exam:scheduled', {
            ...event,
            type: 'exam:scheduled',
        });
        this.broadcastMetricsUpdate('EXAMS');
    }
    handleExamResultRecorded(event) {
        this.logger.debug(`📣 Exam result recorded: ${event.studentId} - ${event.marks}/${event.totalMarks}`);
        this.server.to(`user:${event.studentId}`).emit('exam:result-recorded', {
            ...event,
            type: 'exam:result-recorded',
        });
        this.server.to(`role:HOD`).emit('exam:result-recorded', {
            ...event,
            type: 'exam:result-recorded',
        });
    }
    handleNotification(event) {
        this.logger.debug(`📢 Notification for ${event.userId}: ${event.title}`);
        this.server.to(`user:${event.userId}`).emit('notification', {
            ...event,
            type: 'notification',
            timestamp: new Date(),
        });
    }
    broadcastMetricsUpdate(metricType) {
        this.server.to(`role:ADMIN`).emit('metrics:updated', {
            metricType,
            timestamp: new Date(),
        });
        this.server.to(`role:HOD`).emit('metrics:updated', {
            metricType,
            timestamp: new Date(),
        });
    }
    broadcastAlert(alert) {
        this.server.to(`role:ADMIN`).emit('alert', {
            ...alert,
            timestamp: new Date(),
        });
        this.logger.warn(`⚠️  Alert: ${alert.alertType} - ${alert.message}`);
    }
    getConnectionCount() {
        return this.server.engine.clientsCount;
    }
    getActiveUsers() {
        return Array.from(this.userConnections.keys());
    }
    isUserOnline(userId) {
        const sockets = this.userConnections.get(userId);
        return sockets ? sockets.size > 0 : false;
    }
    sendToUser(userId, event, data) {
        this.server.to(`user:${userId}`).emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }
    sendToRole(role, event, data) {
        this.server.to(`role:${role}`).emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }
    broadcastAll(event, data) {
        this.server.emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }
};
exports.RealtimeGateway = RealtimeGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], RealtimeGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('register-user'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleRegisterUser", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unregister-user'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleUnregisterUser", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('ping'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handlePing", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe-entity'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleSubscribeEntity", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unsubscribe-entity'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleUnsubscribeEntity", null);
__decorate([
    (0, event_emitter_1.OnEvent)('student.enrolled'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.StudentEnrolledEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleStudentEnrolled", null);
__decorate([
    (0, event_emitter_1.OnEvent)('student.updated'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.StudentUpdatedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleStudentUpdated", null);
__decorate([
    (0, event_emitter_1.OnEvent)('attendance.recorded'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.AttendanceRecordedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleAttendanceRecorded", null);
__decorate([
    (0, event_emitter_1.OnEvent)('finance.payment-received'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.PaymentReceivedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handlePaymentReceived", null);
__decorate([
    (0, event_emitter_1.OnEvent)('finance.balance-updated'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.BalanceUpdatedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleBalanceUpdated", null);
__decorate([
    (0, event_emitter_1.OnEvent)('workflow.state-changed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.WorkflowStateChangedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleWorkflowStateChanged", null);
__decorate([
    (0, event_emitter_1.OnEvent)('workflow.completed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.WorkflowCompletedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleWorkflowCompleted", null);
__decorate([
    (0, event_emitter_1.OnEvent)('exam.scheduled'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.ExamScheduledEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleExamScheduled", null);
__decorate([
    (0, event_emitter_1.OnEvent)('exam.result-recorded'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.ExamResultRecordedEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleExamResultRecorded", null);
__decorate([
    (0, event_emitter_1.OnEvent)('notification.created'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [app_events_1.NotificationEvent]),
    __metadata("design:returntype", void 0)
], RealtimeGateway.prototype, "handleNotification", null);
exports.RealtimeGateway = RealtimeGateway = RealtimeGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: (process.env.CORS_ORIGINS || 'http://localhost:3001,http://localhost:3000')
                .split(',')
                .map(origin => origin.trim()),
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    }),
    (0, common_1.Injectable)()
], RealtimeGateway);
//# sourceMappingURL=socket.gateway.js.map