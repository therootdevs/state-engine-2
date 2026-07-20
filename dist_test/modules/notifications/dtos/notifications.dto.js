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
Object.defineProperty(exports, '__esModule', { value: true });
exports.CreateMessageTemplateDto =
  exports.NotificationResponseDto =
  exports.UpdateNotificationDto =
  exports.BulkCreateNotificationsDto =
  exports.CreateNotificationDto =
    void 0;
const class_validator_1 = require('class-validator');
const client_1 = require('@prisma/client');
class CreateNotificationDto {}
exports.CreateNotificationDto = CreateNotificationDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateNotificationDto.prototype,
  'userId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsEnum)(client_1.NotificationType),
    __metadata('design:type', String),
  ],
  CreateNotificationDto.prototype,
  'type',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateNotificationDto.prototype,
  'title',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateNotificationDto.prototype,
  'message',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateNotificationDto.prototype,
  'metadata',
  void 0,
);
class BulkCreateNotificationsDto {}
exports.BulkCreateNotificationsDto = BulkCreateNotificationsDto;
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsUUID)('4', { each: true }),
    __metadata('design:type', Array),
  ],
  BulkCreateNotificationsDto.prototype,
  'userIds',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsEnum)(client_1.NotificationType),
    __metadata('design:type', String),
  ],
  BulkCreateNotificationsDto.prototype,
  'type',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  BulkCreateNotificationsDto.prototype,
  'title',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  BulkCreateNotificationsDto.prototype,
  'message',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  BulkCreateNotificationsDto.prototype,
  'metadata',
  void 0,
);
class UpdateNotificationDto {}
exports.UpdateNotificationDto = UpdateNotificationDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateNotificationDto.prototype,
  'isRead',
  void 0,
);
class NotificationResponseDto {}
exports.NotificationResponseDto = NotificationResponseDto;
class CreateMessageTemplateDto {}
exports.CreateMessageTemplateDto = CreateMessageTemplateDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateMessageTemplateDto.prototype,
  'key',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateMessageTemplateDto.prototype,
  'channel',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateMessageTemplateDto.prototype,
  'subject',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateMessageTemplateDto.prototype,
  'body',
  void 0,
);
//# sourceMappingURL=notifications.dto.js.map
