import {
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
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
export declare class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  server: Server;
  private readonly logger;
  private userConnections;
  afterInit(server: Server): void;
  handleConnection(client: Socket, ...args: any[]): void;
  handleDisconnect(client: Socket): void;
  handleRegisterUser(
    client: Socket,
    data: {
      userId: string;
      role: string;
      departments?: string[];
    },
  ): void;
  handleUnregisterUser(
    client: Socket,
    data: {
      userId: string;
    },
  ): void;
  handlePing(client: Socket): void;
  handleSubscribeEntity(
    client: Socket,
    data: {
      entityType: string;
      entityId: string;
    },
  ): void;
  handleUnsubscribeEntity(
    client: Socket,
    data: {
      entityType: string;
      entityId: string;
    },
  ): void;
  handleStudentEnrolled(event: StudentEnrolledEvent): void;
  handleStudentUpdated(event: StudentUpdatedEvent): void;
  handleAttendanceRecorded(event: AttendanceRecordedEvent): void;
  handlePaymentReceived(event: PaymentReceivedEvent): void;
  handleBalanceUpdated(event: BalanceUpdatedEvent): void;
  handleWorkflowStateChanged(event: WorkflowStateChangedEvent): void;
  handleWorkflowCompleted(event: WorkflowCompletedEvent): void;
  handleExamScheduled(event: ExamScheduledEvent): void;
  handleExamResultRecorded(event: ExamResultRecordedEvent): void;
  handleNotification(event: NotificationEvent): void;
  private broadcastMetricsUpdate;
  private broadcastAlert;
  getConnectionCount(): number;
  getActiveUsers(): string[];
  isUserOnline(userId: string): boolean;
  sendToUser(userId: string, event: string, data: any): void;
  sendToRole(role: string, event: string, data: any): void;
  broadcastAll(event: string, data: any): void;
}
