import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { NotificationsService } from '@/modules/notifications/services/notifications.service';
import { CommunicationService } from '@/modules/notifications/services/communication.service';
import { NotificationsController } from '@/modules/notifications/controllers/notifications.controller';
import { NotificationsGateway } from '@/modules/notifications/gateways/notifications.gateway';
import { PrismaService } from '@/common/database/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
    }),
  ],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    CommunicationService,
    NotificationsGateway,
    PrismaService,
  ],
  exports: [
    NotificationsService,
    CommunicationService,
    NotificationsGateway,
    PrismaService,
  ],
})
export class NotificationsModule {}
