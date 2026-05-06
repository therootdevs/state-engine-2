import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  StudentEnrolledEvent,
  StudentUpdatedEvent,
  AttendanceRecordedEvent,
  PaymentReceivedEvent,
  BalanceUpdatedEvent,
  WorkflowStateChangedEvent,
  WorkflowCompletedEvent,
  NotificationEvent,
  ExamScheduledEvent,
  ExamResultRecordedEvent,
} from '../events/app.events';

/**
 * WebSocket Gateway for Real-time ERP Communication
 *
 * Handles:
 * - Client connections & disconnections
 * - Event broadcasting across modules
 * - Room management for targeted updates
 * - Real-time data synchronization
 */
@WebSocketGateway({
  cors: {
    // CRITICAL: CORS origins from environment to support all deployments
    origin: (
      process.env.CORS_ORIGINS || 'http://localhost:3001,http://localhost:3000'
    )
      .split(',')
      .map((origin) => origin.trim()),
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
@Injectable()
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private userConnections = new Map<string, Set<string>>(); // userId -> Set<socketIds>

  /**
   * Gateway initialized
   */
  afterInit() {
    this.logger.log('✅ WebSocket Gateway initialized');
    this.logger.log(`📡 Real-time communication ready on WebSocket`);
  }

  /**
   * Client connected
   */
  handleConnection(client: Socket) {
    this.logger.log(`🔗 Client connected: ${client.id}`);
    this.logger.debug(`Total connections: ${this.server.engine.clientsCount}`);

    // Send connection confirmation
    client.emit('connected', {
      message: 'Successfully connected to real-time server',
      socketId: client.id,
      timestamp: new Date(),
    });
  }

  /**
   * Client disconnected
   */
  handleDisconnect(client: Socket) {
    // Remove from user connections
    this.userConnections.forEach((sockets) => {
      sockets.delete(client.id);
    });

    this.logger.log(`🔌 Client disconnected: ${client.id}`);
    this.logger.debug(
      `Remaining connections: ${this.server.engine.clientsCount}`,
    );
  }

  // ============================================================================
  // CLIENT MESSAGE HANDLERS
  // ============================================================================

  /**
   * Register user for targeted updates
   * After this, user will receive updates specific to their role/department
   */
  @SubscribeMessage('register-user')
  handleRegisterUser(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { userId: string; role: string; departments?: string[] },
  ) {
    const { userId, role, departments = [] } = data;

    // Track user connection
    if (!this.userConnections.has(userId)) {
      this.userConnections.set(userId, new Set());
    }
    const userSockets = this.userConnections.get(userId);
    if (userSockets) {
      userSockets.add(client.id);
    }

    // Join rooms for targeted updates
    client.join(`user:${userId}`); // Personal updates
    client.join(`role:${role}`); // Role-based updates

    // Department-specific updates (for HOD/ADMIN)
    if (departments.length > 0) {
      departments.forEach((dept) => client.join(`dept:${dept}`));
    }

    this.logger.log(
      `✅ User registered: ${userId} (${role}) - Rooms: user:${userId}, role:${role}`,
    );

    client.emit('registered', {
      message: 'Successfully registered for updates',
      userId,
      role,
      timestamp: new Date(),
    });
  }

  /**
   * Unregister user
   */
  @SubscribeMessage('unregister-user')
  handleUnregisterUser(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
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

  /**
   * Client health check / ping
   */
  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket): void {
    client.emit('pong', { timestamp: new Date() });
  }

  /**
   * Subscribe to real-time updates for specific entity
   * Example: 'subscribe-student', { studentId: '123' }
   */
  @SubscribeMessage('subscribe-entity')
  handleSubscribeEntity(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { entityType: string; entityId: string },
  ) {
    const { entityType, entityId } = data;
    const room = `${entityType}:${entityId}`;
    client.join(room);

    this.logger.debug(`📌 Client ${client.id} subscribed to ${room}`);
    client.emit('subscribed', {
      entityType,
      entityId,
      room,
      timestamp: new Date(),
    });
  }

  /**
   * Unsubscribe from entity updates
   */
  @SubscribeMessage('unsubscribe-entity')
  handleUnsubscribeEntity(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { entityType: string; entityId: string },
  ) {
    const { entityType, entityId } = data;
    const room = `${entityType}:${entityId}`;
    client.leave(room);

    this.logger.debug(`🔌 Client ${client.id} unsubscribed from ${room}`);
  }

  // ============================================================================
  // EVENT LISTENERS - Automatically broadcast events
  // ============================================================================

  /**
   * Broadcast when student enrolled
   * Rooms: role:ADMIN, role:HOD, user:<studentId>, dept:<departmentId>
   */
  @OnEvent('student.enrolled')
  handleStudentEnrolled(event: StudentEnrolledEvent) {
    this.logger.debug(
      `📣 Broadcasting student enrollment: ${event.studentId} → ${event.sectionId}`,
    );

    // Broadcast to relevant parties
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

    // Direct notification to student
    this.server.to(`user:${event.studentId}`).emit('enrollment-confirmed', {
      sectionId: event.sectionId,
      enrollmentId: event.enrollmentId,
      timestamp: event.timestamp,
    });

    // Updated metrics for dashboard
    this.broadcastMetricsUpdate('STUDENTS');
  }

  /**
   * Broadcast student data updates
   */
  @OnEvent('student.updated')
  handleStudentUpdated(event: StudentUpdatedEvent) {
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

  /**
   * Broadcast attendance recorded
   */
  @OnEvent('attendance.recorded')
  handleAttendanceRecorded(event: AttendanceRecordedEvent) {
    this.logger.debug(
      `📣 Recording attendance: ${event.studentId} - ${event.status}`,
    );

    // Broadcast to section
    this.server
      .to(`attendance-session:${event.sessionId}`)
      .emit('attendance:recorded', {
        ...event,
        type: 'attendance:recorded',
      });

    // Notify student
    this.server.to(`user:${event.studentId}`).emit('attendance-marked', {
      sessionId: event.sessionId,
      status: event.status,
      timestamp: event.timestamp,
    });

    // Update metrics
    this.broadcastMetricsUpdate('ATTENDANCE');
  }

  /**
   * Broadcast payment received
   */
  @OnEvent('finance.payment-received')
  handlePaymentReceived(event: PaymentReceivedEvent) {
    this.logger.debug(
      `📣 Payment received: ${event.studentId} - ₹${event.amount}`,
    );

    this.server.to(`role:ADMIN`).emit('finance:payment-received', {
      ...event,
      type: 'finance:payment-received',
    });

    // Notify student
    this.server.to(`user:${event.studentId}`).emit('payment-confirmed', {
      paymentId: event.paymentId,
      amount: event.amount,
      balanceAfter: event.balanceAfter,
      timestamp: event.timestamp,
    });

    // Update metrics
    this.broadcastMetricsUpdate('REVENUE');
  }

  /**
   * Broadcast balance updated
   */
  @OnEvent('finance.balance-updated')
  handleBalanceUpdated(event: BalanceUpdatedEvent) {
    this.logger.debug(
      `📣 Balance updated: ${event.studentId} - ₹${event.newBalance}`,
    );

    this.server.to(`user:${event.studentId}`).emit('balance:updated', {
      ...event,
      type: 'finance:balance-updated',
    });

    this.server.to(`role:FINANCE_OFFICER`).emit('finance:balance-updated', {
      ...event,
      type: 'finance:balance-updated',
    });
  }

  /**
   * Broadcast workflow state changed
   */
  @OnEvent('workflow.state-changed')
  handleWorkflowStateChanged(event: WorkflowStateChangedEvent) {
    this.logger.debug(
      `📣 Workflow state changed: ${event.workflowType} - ${event.previousState} → ${event.newState}`,
    );

    this.server
      .to(`workflow:${event.workflowId}`)
      .emit('workflow:state-changed', {
        ...event,
        type: 'workflow:state-changed',
      });

    // Notify relevant users
    this.server.to(`role:ADMIN`).emit('workflow:state-changed', {
      ...event,
      type: 'workflow:state-changed',
    });
  }

  /**
   * Broadcast workflow completed
   */
  @OnEvent('workflow.completed')
  handleWorkflowCompleted(event: WorkflowCompletedEvent) {
    this.logger.debug(
      `✅ Workflow completed: ${event.workflowType} - Result: ${event.result}`,
    );

    this.server.to(`user:${event.completedBy}`).emit('workflow:completed', {
      ...event,
      type: 'workflow:completed',
    });

    // Notify all admins
    this.server.to(`role:ADMIN`).emit('workflow:completed', {
      ...event,
      type: 'workflow:completed',
    });

    // Alert triggered if rejected
    if (event.result === 'REJECTED') {
      this.broadcastAlert({
        alertType: 'WORKFLOW_PENDING',
        severity: 'WARNING',
        message: `${event.workflowType} workflow was rejected`,
      });
    }
  }

  /**
   * Broadcast exam scheduled
   */
  @OnEvent('exam.scheduled')
  handleExamScheduled(event: ExamScheduledEvent) {
    this.logger.debug(
      `📣 Exam scheduled: ${event.subject} on ${event.scheduledDate}`,
    );

    this.server.emit('exam:scheduled', {
      ...event,
      type: 'exam:scheduled',
    });

    this.broadcastMetricsUpdate('EXAMS');
  }

  /**
   * Broadcast exam result recorded
   */
  @OnEvent('exam.result-recorded')
  handleExamResultRecorded(event: ExamResultRecordedEvent) {
    this.logger.debug(
      `📣 Exam result recorded: ${event.studentId} - ${event.marks}/${event.totalMarks}`,
    );

    this.server.to(`user:${event.studentId}`).emit('exam:result-recorded', {
      ...event,
      type: 'exam:result-recorded',
    });

    this.server.to(`role:HOD`).emit('exam:result-recorded', {
      ...event,
      type: 'exam:result-recorded',
    });
  }

  /**
   * Broadcast inline notification
   */
  @OnEvent('notification.created')
  handleNotification(event: NotificationEvent) {
    this.logger.debug(`📢 Notification for ${event.userId}: ${event.title}`);

    this.server.to(`user:${event.userId}`).emit('notification', {
      ...event,
      type: 'notification',
      timestamp: new Date(),
    });
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Broadcast dashboard metrics update
   */
  private broadcastMetricsUpdate(metricType: string) {
    this.server.to(`role:ADMIN`).emit('metrics:updated', {
      metricType,
      timestamp: new Date(),
      // Actual metrics will be fetched by client via REST API
    });

    this.server.to(`role:HOD`).emit('metrics:updated', {
      metricType,
      timestamp: new Date(),
    });
  }

  /**
   * Broadcast system alert
   */
  private broadcastAlert(alert: {
    alertType: string;
    severity: string;
    message: string;
  }) {
    this.server.to(`role:ADMIN`).emit('alert', {
      ...alert,
      timestamp: new Date(),
    });

    this.logger.warn(`⚠️  Alert: ${alert.alertType} - ${alert.message}`);
  }

  /**
   * Get active connections count
   */
  getConnectionCount(): number {
    return this.server.engine.clientsCount;
  }

  /**
   * Get active user connections
   */
  getActiveUsers(): string[] {
    return Array.from(this.userConnections.keys());
  }

  /**
   * Check if user is online
   */
  isUserOnline(userId: string): boolean {
    const sockets = this.userConnections.get(userId);
    return sockets ? sockets.size > 0 : false;
  }

  /**
   * Send message to specific user
   */
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, {
      ...data,
      timestamp: new Date(),
    });
  }

  /**
   * Send message to all users with role
   */
  sendToRole(role: string, event: string, data: any) {
    this.server.to(`role:${role}`).emit(event, {
      ...data,
      timestamp: new Date(),
    });
  }

  /**
   * Broadcast to all connected clients
   */
  broadcastAll(event: string, data: any) {
    this.server.emit(event, {
      ...data,
      timestamp: new Date(),
    });
  }
}
