import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from '../services/notifications.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('NotificationsGateway');
  private userSockets = new Map<string, Set<string>>();

  constructor(
    private notificationsService: NotificationsService,
    private jwtService: JwtService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
    this.notificationsService.setIO(server);
  }

  handleConnection(client: Socket) {
    const token = client.handshake.auth.token;
    if (!token) {
      client.disconnect();
      return;
    }

    try {
      const decoded = this.jwtService.verify(token);
      const userId = decoded.sub;

      // Join user to their own room
      client.join(userId);

      // Track socket connection
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      const userSockets = this.userSockets.get(userId);
      if (userSockets) {
        userSockets.add(client.id);
      }

      // Broadcast user online status
      client.broadcast.emit('user:online', { userId, timestamp: new Date() });

      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } catch (error) {
      this.logger.error('Invalid token:', (error as Error).message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const token = client.handshake.auth.token;

    if (token) {
      try {
        const decoded = this.jwtService.verify(token);
        const userId = decoded.sub;

        // Remove socket from user set
        const sockets = this.userSockets.get(userId);
        if (sockets) {
          sockets.delete(client.id);
          if (sockets.size === 0) {
            this.userSockets.delete(userId);
            // Broadcast user offline status
            client.broadcast.emit('user:offline', {
              userId,
              timestamp: new Date(),
            });
          }
        }

        this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
      } catch (error) {
        this.logger.error('Error during disconnect:', (error as Error).message);
      }
    }
  }

  @SubscribeMessage('notification:subscribe')
  handleSubscribe(client: Socket, data: { userId: string }) {
    const token = client.handshake.auth.token;
    try {
      const decoded = this.jwtService.verify(token);
      if (decoded.sub === data.userId) {
        client.join(data.userId);
        client.emit('subscribe:success', { userId: data.userId });
      }
    } catch (error) {
      client.emit('subscribe:error', { error: 'Unauthorized' });
    }
  }

  @SubscribeMessage('notification:unsubscribe')
  handleUnsubscribe(client: Socket, data: { userId: string }) {
    client.leave(data.userId);
    client.emit('unsubscribe:success', { userId: data.userId });
  }

  @SubscribeMessage('notification:mark-read')
  async handleMarkRead(
    client: Socket,
    data: { notificationId: string; companyId: string },
  ) {
    try {
      const token = client.handshake.auth.token;
      this.jwtService.verify(token);

      await this.notificationsService.markAsRead(
        data.notificationId,
        data.companyId,
      );

      client.emit('mark-read:success', { notificationId: data.notificationId });
    } catch (error) {
      client.emit('mark-read:error', { error: (error as Error).message });
    }
  }

  @SubscribeMessage('notification:mark-all-read')
  async handleMarkAllRead(
    client: Socket,
    data: { userId: string; companyId: string },
  ) {
    try {
      const token = client.handshake.auth.token;
      const decoded = this.jwtService.verify(token);

      if (decoded.sub === data.userId) {
        await this.notificationsService.markAllAsRead(
          data.userId,
          data.companyId,
        );
        client.emit('mark-all-read:success');
      }
    } catch (error) {
      client.emit('mark-all-read:error', { error: (error as Error).message });
    }
  }

  @SubscribeMessage('notification:get-unread-count')
  async handleGetUnreadCount(
    client: Socket,
    data: { userId: string; companyId: string },
  ) {
    try {
      const token = client.handshake.auth.token;
      const decoded = this.jwtService.verify(token);

      if (decoded.sub === data.userId) {
        const count = await this.notificationsService.getUnreadCount(
          data.userId,
          data.companyId,
        );
        client.emit('unread-count', { count });
      }
    } catch (error) {
      client.emit('error', { error: (error as Error).message });
    }
  }

  // Emit notification to specific user
  emitToUser(userId: string, event: string, data: any) {
    this.server.to(userId).emit(event, data);
  }

  // Emit notification to company
  emitToCompany(companyId: string, event: string, data: any) {
    this.server.to(companyId).emit(event, data);
  }

  // Broadcast to all
  broadcast(event: string, data: any) {
    this.server.emit(event, data);
  }
}
