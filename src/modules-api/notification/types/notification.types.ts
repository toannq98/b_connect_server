import { NotificationEntityType } from '../enums/notification-entity-type.enum';
import { NotificationType } from '../enums/notification-type.enum';

export type NotificationSocketPayload = {
  id: number;
  type: string;
  actorId: number;
  createdAt: string;
  entityType: string;
  entityId: number;
};

// src/modules-api/notification/types/notification-payload.type.ts

export type NotificationPayload = {
  /** Người nhận notification */
  userId: number;

  /** Người tạo hành động (ai gửi lời mời / ai accept) */
  actorId?: number | null;

  /** Loại notification */
  type: NotificationType;

  /** Tiêu đề hiển thị */
  title: string;

  /** Nội dung hiển thị */
  content: string;

  /** Liên kết tới entity gốc (friend_request, post, order, ...) */
  entityType: NotificationEntityType;

  /** ID của entity */
  entityId: number;
};
