'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.NotificationsController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const notifications_service_1 = require('@/modules/notifications/services/notifications.service');
const notifications_dto_1 = require('@/modules/notifications/dtos/notifications.dto');
let NotificationsController = class NotificationsController {
  constructor(notificationsService) {
    this.notificationsService = notificationsService;
  }
  async getCurrentUserNotificationFeed(companyId, userId, skip = 0, take = 10) {
    return this.notificationsService.getCurrentUserNotificationFeed(
      userId,
      companyId,
      Number(skip),
      Number(take),
    );
  }
  async createMessageTemplate(companyId, dto) {
    return this.notificationsService.createMessageTemplate(companyId, dto);
  }
  async listMessageTemplates(companyId, key, channel) {
    return this.notificationsService.listMessageTemplates(
      companyId,
      key,
      channel,
    );
  }
  async createNotification(companyId, createNotificationDto) {
    return this.notificationsService.createNotification(
      companyId,
      createNotificationDto,
    );
  }
  async createBulkNotifications(companyId, bulkCreateDto) {
    return this.notificationsService.createBulkNotifications(
      companyId,
      bulkCreateDto,
    );
  }
  async getUserNotifications(userId, companyId, skip = 0, take = 10) {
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
  async getUnreadNotifications(userId, companyId) {
    return this.notificationsService.getUnreadNotifications(userId, companyId);
  }
  async getUnreadCount(userId, companyId) {
    const count = await this.notificationsService.getUnreadCount(
      userId,
      companyId,
    );
    return { userId, unreadCount: count };
  }
  async getNotification(notificationId, companyId) {
    return this.notificationsService.getNotification(notificationId, companyId);
  }
  async markAsRead(notificationId, companyId) {
    return this.notificationsService.markAsRead(notificationId, companyId);
  }
  async markAllAsRead(userId, companyId) {
    return this.notificationsService.markAllAsRead(userId, companyId);
  }
  async deleteNotification(notificationId, companyId) {
    return this.notificationsService.deleteNotification(
      notificationId,
      companyId,
    );
  }
  async deleteAllNotifications(userId, companyId) {
    return this.notificationsService.deleteAllNotifications(userId, companyId);
  }
};
exports.NotificationsController = NotificationsController;
__decorate(
  [
    (0, common_1.Get)(),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Query)('skip')),
    __param(3, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'getCurrentUserNotificationFeed',
  null,
);
__decorate(
  [
    (0, common_1.Post)('templates'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      notifications_dto_1.CreateMessageTemplateDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'createMessageTemplate',
  null,
);
__decorate(
  [
    (0, common_1.Get)('templates'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('key')),
    __param(2, (0, common_1.Query)('channel')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'listMessageTemplates',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      notifications_dto_1.CreateNotificationDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'createNotification',
  null,
);
__decorate(
  [
    (0, common_1.Post)('bulk'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      notifications_dto_1.BulkCreateNotificationsDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'createBulkNotifications',
  null,
);
__decorate(
  [
    (0, common_1.Get)('user/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Query)('skip')),
    __param(3, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'getUserNotifications',
  null,
);
__decorate(
  [
    (0, common_1.Get)('user/:userId/unread'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'getUnreadNotifications',
  null,
);
__decorate(
  [
    (0, common_1.Get)('user/:userId/unread-count'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'getUnreadCount',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'getNotification',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id/mark-read'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'markAsRead',
  null,
);
__decorate(
  [
    (0, common_1.Put)('user/:userId/mark-all-read'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'markAllAsRead',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'deleteNotification',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('user/:userId/all'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  NotificationsController.prototype,
  'deleteAllNotifications',
  null,
);
exports.NotificationsController = NotificationsController = __decorate(
  [
    (0, common_1.Controller)('notifications'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [
      notifications_service_1.NotificationsService,
    ]),
  ],
  NotificationsController,
);
//# sourceMappingURL=notifications.controller.js.map
