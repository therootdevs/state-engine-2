import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { NotificationsService } from '@/modules/notifications/services/notifications.service';
import {
  CreateNotificationDto,
  BulkCreateNotificationsDto,
  CreateMessageTemplateDto,
  BroadcastNotificationDto,
  ScheduleDispatchDto,
  CreateAnnouncementDto,
  CreateDirectMessageDto,
  CreateCommunicationCampaignDto,
} from '@/modules/notifications/dtos/notifications.dto';

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get()
  async getCurrentUserNotificationFeed(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.notificationsService.getCurrentUserNotificationFeed(
      userId,
      companyId,
      Number(skip),
      Number(take),
    );
  }

  @Post('templates')
  @HttpCode(HttpStatus.CREATED)
  async createMessageTemplate(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateMessageTemplateDto,
  ) {
    return this.notificationsService.createMessageTemplate(companyId, dto);
  }

  @Get('templates')
  async listMessageTemplates(
    @GetCompanyId() companyId: string,
    @Query('key') key?: string,
    @Query('channel') channel?: string,
  ) {
    return this.notificationsService.listMessageTemplates(
      companyId,
      key,
      channel,
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createNotification(
    @GetCompanyId() companyId: string,
    @Body() createNotificationDto: CreateNotificationDto,
  ) {
    return this.notificationsService.createNotification(
      companyId,
      createNotificationDto,
    );
  }

  @Post('bulk')
  @HttpCode(HttpStatus.CREATED)
  async createBulkNotifications(
    @GetCompanyId() companyId: string,
    @Body() bulkCreateDto: BulkCreateNotificationsDto,
  ) {
    return this.notificationsService.createBulkNotifications(
      companyId,
      bulkCreateDto,
    );
  }

  @Post('broadcast')
  @HttpCode(HttpStatus.CREATED)
  async broadcast(
    @GetCompanyId() companyId: string,
    @Body() dto: BroadcastNotificationDto,
  ) {
    return this.notificationsService.broadcastToAudience(companyId, dto);
  }

  @Post('schedule')
  @HttpCode(HttpStatus.CREATED)
  async scheduleDispatch(
    @GetCompanyId() companyId: string,
    @Body() dto: ScheduleDispatchDto,
  ) {
    return this.notificationsService.scheduleDispatch(companyId, dto);
  }

  @Get('user/:userId')
  async getUserNotifications(
    @Param('userId') userId: string,
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const notifications = await this.notificationsService.getUserNotifications(
      userId,
      companyId,
      Number(skip),
      Number(take),
    );
    const count = await this.notificationsService.getUserNotificationsCount(
      userId,
      companyId,
    );

    return {
      data: notifications,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('user/:userId/unread')
  async getUnreadNotifications(
    @Param('userId') userId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.getUnreadNotifications(userId, companyId);
  }

  @Get('user/:userId/unread-count')
  async getUnreadCount(
    @Param('userId') userId: string,
    @GetCompanyId() companyId: string,
  ) {
    const count = await this.notificationsService.getUnreadCount(
      userId,
      companyId,
    );
    return { userId, unreadCount: count };
  }

  @Get(':id')
  async getNotification(
    @Param('id') notificationId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.getNotification(notificationId, companyId);
  }

  @Put(':id/mark-read')
  async markAsRead(
    @Param('id') notificationId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.markAsRead(notificationId, companyId);
  }

  @Put('user/:userId/mark-all-read')
  async markAllAsRead(
    @Param('userId') userId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.markAllAsRead(userId, companyId);
  }

  @Delete(':id')
  async deleteNotification(
    @Param('id') notificationId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.deleteNotification(
      notificationId,
      companyId,
    );
  }

  @Delete('user/:userId/all')
  async deleteAllNotifications(
    @Param('userId') userId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.notificationsService.deleteAllNotifications(userId, companyId);
  }

  @Post('announcements')
  @HttpCode(HttpStatus.CREATED)
  async createAnnouncement(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateAnnouncementDto,
  ) {
    return this.notificationsService.createAnnouncement(companyId, userId, dto);
  }

  @Get('announcements')
  async listAnnouncements(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('role') role?: string,
  ) {
    return this.notificationsService.listAnnouncements(companyId, userId, role);
  }

  @Post('announcements/:id/ack')
  async ackAnnouncement(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('id') id: string,
  ) {
    return this.notificationsService.acknowledgeAnnouncement(
      companyId,
      id,
      userId,
    );
  }

  @Post('direct-messages')
  async sendDirectMessage(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateDirectMessageDto,
  ) {
    return this.notificationsService.sendDirectMessage(companyId, userId, dto);
  }

  @Get('direct-messages/:withUserId')
  async listDirectMessages(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Param('withUserId') withUserId: string,
  ) {
    return this.notificationsService.listDirectMessages(
      companyId,
      userId,
      withUserId,
    );
  }

  @Post('campaigns')
  async createCampaign(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateCommunicationCampaignDto,
  ) {
    return this.notificationsService.createCampaign(companyId, userId, dto);
  }

  @Post('campaigns/:id/execute')
  async executeCampaign(
    @GetCompanyId() companyId: string,
    @Param('id') id: string,
  ) {
    return this.notificationsService.executeCampaign(companyId, id);
  }
}
