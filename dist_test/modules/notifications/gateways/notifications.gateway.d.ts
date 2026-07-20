import {
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from '../services/notifications.service';
export declare class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private notificationsService;
  private jwtService;
  server: Server;
  private logger;
  private userSockets;
  constructor(
    notificationsService: NotificationsService,
    jwtService: JwtService,
  );
  afterInit(server: Server): void;
  handleConnection(client: Socket): void;
  handleDisconnect(client: Socket): void;
  handleSubscribe(
    client: Socket,
    data: {
      userId: string;
    },
  ): void;
  handleUnsubscribe(
    client: Socket,
    data: {
      userId: string;
    },
  ): void;
  handleMarkRead(
    client: Socket,
    data: {
      notificationId: string;
      companyId: string;
    },
  ): Promise<void>;
  handleMarkAllRead(
    client: Socket,
    data: {
      userId: string;
      companyId: string;
    },
  ): Promise<void>;
  handleGetUnreadCount(
    client: Socket,
    data: {
      userId: string;
      companyId: string;
    },
  ): Promise<void>;
  emitToUser(userId: string, event: string, data: any): void;
  emitToCompany(companyId: string, event: string, data: any): void;
  broadcast(event: string, data: any): void;
}
