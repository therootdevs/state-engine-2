import {
  Injectable,
  NotFoundException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Server } from 'socket.io';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import { Cron, CronExpression } from '@nestjs/schedule';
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
import { CommunicationService } from '@/modules/notifications/services/communication.service';

@Injectable()
export class NotificationsService {
  private logger = new Logger(NotificationsService.name);
  private io: Server;

  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private communicationService: CommunicationService,
  ) {}

  setIO(io: Server) {
    this.io = io;
  }

  private emitToUser(userId: string, event: string, data: any) {
    if (this.io) {
      this.io.to(userId).emit(event, data);
      this.logger.debug(`Emitted ${event} to user ${userId}`);
    }
  }

  private broadcastNotification(notification: any) {
    if (this.io) {
      this.io.to(notification.userId).emit('notification', notification);
      this.io
        .to(notification.companyId)
        .emit('notification:broadcast', notification);
    }
  }

  private inferActivityType(notification: {
    title?: string;
    message?: string;
    type?: string;
  }) {
    const blob =
      `${notification.title || ''} ${notification.message || ''}`.toLowerCase();
    if (blob.includes('attendance')) return 'ATTENDANCE_MARKED';
    if (blob.includes('payment') || blob.includes('fee'))
      return 'PAYMENT_RECORDED';
    if (blob.includes('certificate')) return 'CERTIFICATE_UPDATE';
    return String(notification.type || 'GENERAL').toUpperCase();
  }

  async getCurrentUserNotificationFeed(
    userId: string,
    companyId: string,
    skip = 0,
    take = 10,
  ) {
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

  async createNotification(
    companyId: string,
    createNotificationDto: CreateNotificationDto,
  ) {
    const eventKey = `notification.${String(createNotificationDto.type).toUpperCase()}`;
    const trigger = await (
      this.prisma as any
    ).notificationTriggerConfig.findUnique({
      where: { companyId_eventKey: { companyId, eventKey } },
    });
    if (trigger && !trigger.isEnabled) {
      return { skipped: true, reason: `Trigger disabled for ${eventKey}` };
    }

    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: createNotificationDto.userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    const notification = await this.prisma.notification.create({
      data: {
        id: uuidv4(),
        companyId,
        userId: createNotificationDto.userId,
        type: createNotificationDto.type,
        title: createNotificationDto.title,
        message: createNotificationDto.message,
        metadata: createNotificationDto.metadata,
      },
    });

    // Emit real-time notification
    this.broadcastNotification(notification);
    this.eventEmitter.emit(`notification.${notification.type}`, notification);
    this.emitToUser(notification.userId, 'notification:unread-count', {
      unreadCount: await this.getUnreadCount(notification.userId, companyId),
    });

    const targetUser = await this.prisma.user.findUnique({
      where: { id: createNotificationDto.userId },
      select: { id: true, email: true, phone: true },
    });
    if (targetUser) {
      await this.communicationService.sendPush(
        companyId,
        targetUser.id,
        notification.title,
        notification.message,
      );
    }

    return notification;
  }

  async createBulkNotifications(
    companyId: string,
    bulkCreateDto: BulkCreateNotificationsDto,
  ) {
    const notifications: any[] = [];

    for (const userId of bulkCreateDto.userIds) {
      // Verify user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (user && user.companyId === companyId) {
        const notification = await this.prisma.notification.create({
          data: {
            id: uuidv4(),
            companyId,
            userId,
            type: bulkCreateDto.type,
            title: bulkCreateDto.title,
            message: bulkCreateDto.message,
            metadata: bulkCreateDto.metadata,
          },
        });

        notifications.push(notification);

        // Emit real-time notification
        this.broadcastNotification(notification);
        this.eventEmitter.emit(
          `notification.${notification.type}`,
          notification,
        );
      }
    }

    return notifications;
  }

  async getNotification(notificationId: string, companyId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
      include: {
        user: true,
      },
    });

    if (!notification || notification.companyId !== companyId) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async getUserNotifications(
    userId: string,
    companyId: string,
    skip = 0,
    take = 10,
  ) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.notification.findMany({
      where: { userId, companyId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserNotificationsCount(
    userId: string,
    companyId: string,
  ): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, companyId },
    });
  }

  async getUnreadNotifications(userId: string, companyId: string) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.notification.findMany({
      where: { userId, companyId, isRead: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUnreadCount(userId: string, companyId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, companyId, isRead: false },
    });
  }

  async markAsRead(notificationId: string, companyId: string) {
    // Validate notification exists
    const notification = await this.getNotification(notificationId, companyId);

    const updated = await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Emit real-time update
    this.emitToUser(notification.userId, 'notification:marked-read', {
      notificationId,
    });
    this.emitToUser(notification.userId, 'notification:unread-count', {
      unreadCount: await this.getUnreadCount(notification.userId, companyId),
    });

    return updated;
  }

  async markAllAsRead(userId: string, companyId: string) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    const result = await this.prisma.notification.updateMany({
      where: { userId, companyId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Emit real-time update
    this.emitToUser(userId, 'notification:all-marked-read', {
      count: result.count,
    });
    this.emitToUser(userId, 'notification:unread-count', { unreadCount: 0 });

    return result;
  }

  async createMessageTemplate(
    companyId: string,
    dto: CreateMessageTemplateDto,
  ) {
    const lastVersion = await (this.prisma as any).messageTemplate.findFirst({
      where: {
        companyId,
        key: dto.key,
        channel: dto.channel,
      },
      orderBy: { version: 'desc' },
    });

    return (this.prisma as any).messageTemplate.create({
      data: {
        id: uuidv4(),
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

  async listMessageTemplates(
    companyId: string,
    key?: string,
    channel?: string,
  ) {
    return (this.prisma as any).messageTemplate.findMany({
      where: {
        companyId,
        key: key || undefined,
        channel: channel || undefined,
      },
      orderBy: [{ key: 'asc' }, { channel: 'asc' }, { version: 'desc' }],
    });
  }

  async deleteNotification(notificationId: string, companyId: string) {
    await this.getNotification(notificationId, companyId);

    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async deleteAllNotifications(userId: string, companyId: string) {
    // Verify user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.companyId !== companyId) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.notification.deleteMany({
      where: { userId, companyId },
    });
  }

  private async resolveAudienceUserIds(
    companyId: string,
    dto: BroadcastNotificationDto,
  ): Promise<string[]> {
    if (dto.audienceType === 'USER_IDS') return dto.userIds || [];
    if (dto.audienceType === 'ROLE') {
      const users = await this.prisma.user.findMany({
        where: {
          companyId,
          userRoles: { some: { role: { name: dto.role || '' } } },
        },
        select: { id: true },
      });
      return users.map((u) => u.id);
    }
    if (dto.audienceType === 'DEPARTMENT') {
      const users = await this.prisma.user.findMany({
        where: {
          companyId,
          OR: [
            { employeeProfile: { is: { departmentId: dto.departmentId } } },
            { studentProfile: { is: { departmentId: dto.departmentId } } },
          ],
        },
        select: { id: true },
      });
      return users.map((u) => u.id);
    }
    if (dto.audienceType === 'SECTION') {
      const enrollments = await (this.prisma as any).studentEnrollment.findMany(
        {
          where: { companyId, sectionId: dto.sectionId },
          include: { studentProfile: { select: { userId: true } } },
        },
      );
      return enrollments
        .map((x: any) => x.studentProfile?.userId)
        .filter(Boolean);
    }
    return [];
  }

  async broadcastToAudience(companyId: string, dto: BroadcastNotificationDto) {
    const userIds = await this.resolveAudienceUserIds(companyId, dto);
    return this.createBulkNotifications(companyId, {
      userIds,
      type: dto.type,
      title: dto.title,
      message: dto.message,
      metadata: JSON.stringify({ audienceType: dto.audienceType }),
    });
  }

  async scheduleDispatch(companyId: string, dto: ScheduleDispatchDto) {
    return (this.prisma as any).communicationDispatchJob.create({
      data: {
        id: uuidv4(),
        companyId,
        channel: dto.channel,
        targetUserId: dto.targetUserId,
        templateKey: dto.templateKey || null,
        payload: dto.payload || {},
        scheduledAt: new Date(dto.scheduledAt),
        status: 'PENDING',
      },
    });
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async processDispatchQueue() {
    const dueJobs = await (
      this.prisma as any
    ).communicationDispatchJob.findMany({
      where: { status: 'PENDING', scheduledAt: { lte: new Date() } },
      take: 50,
      orderBy: { scheduledAt: 'asc' },
    });

    for (const job of dueJobs) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { id: job.targetUserId || '' },
          include: { parentProfile: true },
        });
        if (!user) throw new NotFoundException('Target user not found');
        const payload = (job.payload || {}) as Record<string, any>;
        const dnd = await this.communicationService.isInParentDnd(
          job.companyId,
          user.id,
        );
        if (
          dnd &&
          ['SMS', 'WHATSAPP', 'PUSH'].includes(
            String(job.channel).toUpperCase(),
          )
        ) {
          await (this.prisma as any).communicationDispatchJob.update({
            where: { id: job.id },
            data: { status: 'SKIPPED_DND', attempts: job.attempts + 1 },
          });
          continue;
        }

        let subject = String(payload.subject || 'ERP Notification');
        let message = String(payload.message || '');
        if (job.templateKey) {
          const template = await this.communicationService.getTemplate(
            job.companyId,
            job.templateKey,
            String(job.channel).toUpperCase(),
          );
          if (template) {
            subject = this.communicationService.interpolate(
              template.subject || subject,
              payload,
            );
            message = this.communicationService.interpolate(
              template.body,
              payload,
            );
          }
        }

        const channel = String(job.channel).toUpperCase();
        if (channel === 'EMAIL') {
          if (!user.email) throw new BadRequestException('No email for target');
          await this.communicationService.sendEmail(
            job.companyId,
            user.email,
            subject,
            message,
          );
        } else if (channel === 'SMS') {
          if (!user.phone) throw new BadRequestException('No phone for target');
          await this.communicationService.sendSms(
            job.companyId,
            user.phone,
            message,
          );
        } else if (channel === 'PUSH') {
          await this.communicationService.sendPush(
            job.companyId,
            user.id,
            subject,
            message,
          );
        } else if (channel === 'WHATSAPP') {
          if (!user.phone) throw new BadRequestException('No phone for target');
          await this.communicationService.sendWhatsApp(
            job.companyId,
            user.phone,
            message,
          );
        }

        await (this.prisma as any).communicationDispatchJob.update({
          where: { id: job.id },
          data: { status: 'SENT', attempts: job.attempts + 1, lastError: null },
        });
      } catch (error: any) {
        await (this.prisma as any).communicationDispatchJob.update({
          where: { id: job.id },
          data: {
            status: 'FAILED',
            attempts: job.attempts + 1,
            lastError: String(error?.message || error),
          },
        });
      }
    }
  }

  async createAnnouncement(
    companyId: string,
    userId: string,
    dto: CreateAnnouncementDto,
  ) {
    return (this.prisma as any).announcement.create({
      data: {
        id: uuidv4(),
        companyId,
        createdByUserId: userId,
        title: dto.title,
        body: dto.body,
        category: dto.category || null,
        isPinned: dto.isPinned ?? false,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        targetRole: dto.targetRole || null,
        targetDepartmentId: dto.targetDepartmentId || null,
        targetSectionId: dto.targetSectionId || null,
      },
    });
  }

  async listAnnouncements(companyId: string, userId: string, role?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employeeProfile: { select: { departmentId: true } },
        studentProfile: { select: { departmentId: true } },
      },
    });
    const deptId =
      user?.employeeProfile?.departmentId || user?.studentProfile?.departmentId;
    return (this.prisma as any).announcement.findMany({
      where: {
        companyId,
        AND: [
          {
            OR: [
              { targetRole: null },
              { targetRole: role || undefined },
              { targetDepartmentId: deptId || undefined },
            ],
          },
          { OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }] },
        ],
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async acknowledgeAnnouncement(
    companyId: string,
    announcementId: string,
    userId: string,
  ) {
    return (this.prisma as any).announcementReadAck.upsert({
      where: { announcementId_userId: { announcementId, userId } },
      update: { readAt: new Date() },
      create: {
        id: uuidv4(),
        companyId,
        announcementId,
        userId,
        readAt: new Date(),
      },
    });
  }

  async sendDirectMessage(
    companyId: string,
    senderUserId: string,
    dto: CreateDirectMessageDto,
  ) {
    const sender = await this.prisma.user.findUnique({
      where: { id: senderUserId },
      include: { studentProfile: true, employeeProfile: true },
    });
    const receiver = await this.prisma.user.findUnique({
      where: { id: dto.recipientUserId },
      include: { studentProfile: true, employeeProfile: true },
    });
    if (!sender || !receiver) throw new NotFoundException('User not found');

    const isStudentFacultyPair =
      (!!sender.studentProfile && !!receiver.employeeProfile) ||
      (!!sender.employeeProfile && !!receiver.studentProfile);
    if (!isStudentFacultyPair) {
      throw new BadRequestException(
        'Direct messaging allowed only between student and faculty/mentor',
      );
    }

    const studentUserId = sender.studentProfile ? sender.id : receiver.id;
    const facultyUserId = sender.employeeProfile ? sender.id : receiver.id;
    const thread = await (this.prisma as any).directMessageThread.upsert({
      where: {
        companyId_studentUserId_facultyUserId: {
          companyId,
          studentUserId,
          facultyUserId,
        },
      },
      update: { isActive: true },
      create: {
        id: uuidv4(),
        companyId,
        studentUserId,
        facultyUserId,
        isActive: true,
      },
    });

    const message = await (this.prisma as any).directMessage.create({
      data: {
        id: uuidv4(),
        companyId,
        threadId: thread.id,
        senderUserId,
        message: dto.message,
        attachmentUrl: dto.attachmentUrl || null,
      },
    });

    this.emitToUser(dto.recipientUserId, 'direct-message', message);
    return message;
  }

  async listDirectMessages(
    companyId: string,
    userId: string,
    withUserId: string,
  ) {
    const thread = await (this.prisma as any).directMessageThread.findFirst({
      where: {
        companyId,
        OR: [
          { studentUserId: userId, facultyUserId: withUserId },
          { studentUserId: withUserId, facultyUserId: userId },
        ],
      },
    });
    if (!thread) return [];
    return (this.prisma as any).directMessage.findMany({
      where: { companyId, threadId: thread.id },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createCampaign(
    companyId: string,
    createdByUserId: string,
    dto: CreateCommunicationCampaignDto,
  ) {
    return (this.prisma as any).communicationCampaign.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        channel: dto.channel,
        templateKey: dto.templateKey || null,
        payload: dto.payload || {},
        audienceType: dto.audienceType,
        status: dto.scheduledAt ? 'SCHEDULED' : 'DRAFT',
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        createdByUserId,
      },
    });
  }

  async executeCampaign(companyId: string, campaignId: string) {
    const campaign = await (this.prisma as any).communicationCampaign.findFirst(
      {
        where: { id: campaignId, companyId },
      },
    );
    if (!campaign) throw new NotFoundException('Campaign not found');
    const dto: BroadcastNotificationDto = {
      audienceType: campaign.audienceType,
      role: (campaign.payload || {}).role,
      departmentId: (campaign.payload || {}).departmentId,
      sectionId: (campaign.payload || {}).sectionId,
      userIds: (campaign.payload || {}).userIds,
      type: 'GENERAL' as any,
      title: (campaign.payload || {}).title || campaign.name,
      message: (campaign.payload || {}).message || '',
    };
    const users = await this.resolveAudienceUserIds(companyId, dto);
    for (const userId of users) {
      await this.scheduleDispatch(companyId, {
        channel: campaign.channel,
        targetUserId: userId,
        templateKey: campaign.templateKey || undefined,
        payload: campaign.payload || {},
        scheduledAt: (campaign.scheduledAt
          ? new Date(campaign.scheduledAt)
          : new Date()
        ).toISOString(),
      });
    }
    await (this.prisma as any).communicationCampaign.update({
      where: { id: campaignId },
      data: { status: 'QUEUED' },
    });
    return { campaignId, queued: users.length };
  }
}
